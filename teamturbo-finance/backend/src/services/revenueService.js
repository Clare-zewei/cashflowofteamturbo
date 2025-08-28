const { pool } = require('../models/database');
const { redisClient } = require('../utils/redis');

const revenueService = {
  async createRevenueConfiguration(data) {
    const { 
      userId, 
      configName, 
      pricingModel, 
      priceTiers, 
      trialConversionRate,
      retentionRates,
      ltvMultipliers 
    } = data;
    
    const query = `
      INSERT INTO revenue_configurations 
      (user_id, config_name, pricing_model, price_tiers, trial_conversion_rate, retention_rates, ltv_multipliers)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId || 'default',
      configName,
      pricingModel,
      JSON.stringify(priceTiers),
      trialConversionRate,
      JSON.stringify(retentionRates),
      JSON.stringify(ltvMultipliers)
    ]);
    
    return result.rows[0];
  },

  async getRevenueConfiguration(userId = 'default') {
    const query = `
      SELECT * FROM revenue_configurations 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  },

  async calculateRevenueForecast(allocationResults, revenueConfig, timeFrame = 36) {
    const cacheKey = `revenue_forecast:${JSON.stringify(allocationResults)}:${revenueConfig.id}:${timeFrame}`;
    
    try {
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (error) {
      console.log('Redis cache error:', error.message);
    }

    const forecast = await this.generateRevenueForecast(allocationResults, revenueConfig, timeFrame);
    
    try {
      await redisClient.setEx(cacheKey, 1800, JSON.stringify(forecast)); // 30 minutes
    } catch (error) {
      console.log('Redis cache error:', error.message);
    }
    
    return forecast;
  },

  async generateRevenueForecast(allocationResults, revenueConfig, timeFrame) {
    const priceTiers = revenueConfig.price_tiers;
    const retentionRates = revenueConfig.retention_rates;
    const ltvMultipliers = revenueConfig.ltv_multipliers;
    const conversionRate = parseFloat(revenueConfig.trial_conversion_rate);

    // Calculate weighted average price
    const avgPrice = priceTiers.reduce((sum, tier) => 
      sum + (tier.price * tier.percentage / 100), 0
    );

    const forecast = {
      configuration: revenueConfig,
      timeFrame,
      monthlyForecasts: [],
      summary: {
        totalMRR: 0,
        totalARR: 0,
        totalCustomers: 0,
        avgLTV: 0,
        channelContributions: {}
      }
    };

    let cumulativeMRR = 0;
    let cumulativeCustomers = 0;
    const monthlyNewCustomers = {};
    const channelCustomers = {};

    // Process acquisition data from marketing allocation
    for (let month = 1; month <= timeFrame; month++) {
      const monthData = {
        month,
        newRevenue: 0,
        renewalRevenue: 0,
        upgradeRevenue: 0,
        churnRevenue: 0,
        netMRRChange: 0,
        totalMRR: 0,
        newCustomers: 0,
        totalCustomers: 0,
        channelBreakdown: {}
      };

      // Calculate new acquisitions for this month
      allocationResults.channels.forEach(channel => {
        const channelName = channel.channel;
        const ltvMultiplier = ltvMultipliers[channelName] || 1.0;
        
        let monthlyAcquisitions = 0;
        
        if (channelName === 'Content Marketing + SEO' && channel.phases) {
          const phase = channel.phases.find(p => p.month === month);
          if (phase) {
            monthlyAcquisitions = Math.round(phase.users * conversionRate);
          }
        } else {
          // For other channels, distribute evenly across timeframe
          const totalUsers = channel.expectedUsers || 0;
          monthlyAcquisitions = Math.round((totalUsers / timeFrame) * conversionRate);
        }

        if (monthlyAcquisitions > 0) {
          const channelRevenue = monthlyAcquisitions * avgPrice * ltvMultiplier;
          monthData.newRevenue += channelRevenue;
          monthData.newCustomers += monthlyAcquisitions;
          monthData.channelBreakdown[channelName] = {
            customers: monthlyAcquisitions,
            revenue: channelRevenue,
            ltvMultiplier
          };

          // Track for churn calculations
          if (!monthlyNewCustomers[month]) monthlyNewCustomers[month] = {};
          monthlyNewCustomers[month][channelName] = monthlyAcquisitions;
          
          if (!channelCustomers[channelName]) channelCustomers[channelName] = 0;
          channelCustomers[channelName] += monthlyAcquisitions;
        }
      });

      // Calculate renewals and churn
      for (let pastMonth = 1; pastMonth < month; pastMonth++) {
        if (monthlyNewCustomers[pastMonth]) {
          Object.entries(monthlyNewCustomers[pastMonth]).forEach(([channelName, customers]) => {
            const monthsActive = month - pastMonth;
            const ltvMultiplier = ltvMultipliers[channelName] || 1.0;
            
            // Apply retention rate
            let retentionRate = retentionRates.month_1 || 0.85;
            if (monthsActive >= 24) retentionRate = retentionRates.month_24 || 0.65;
            else if (monthsActive >= 12) retentionRate = retentionRates.month_12 || 0.70;
            else if (monthsActive >= 6) retentionRate = retentionRates.month_6 || 0.75;
            
            const survivingCustomers = Math.round(customers * Math.pow(retentionRate, monthsActive));
            const churnedCustomers = customers - survivingCustomers;
            
            if (survivingCustomers > 0) {
              monthData.renewalRevenue += survivingCustomers * avgPrice * ltvMultiplier;
            }
            
            if (churnedCustomers > 0) {
              monthData.churnRevenue -= churnedCustomers * avgPrice * ltvMultiplier;
            }
          });
        }
      }

      // Calculate upgrade revenue (5% of existing customers upgrade monthly)
      const upgradeRate = 0.05;
      const upgradeDelta = avgPrice * 0.5; // Average $40 upgrade
      monthData.upgradeRevenue = cumulativeCustomers * upgradeRate * upgradeDelta;

      // Calculate totals
      monthData.netMRRChange = monthData.newRevenue + monthData.renewalRevenue + 
                              monthData.upgradeRevenue + monthData.churnRevenue;
      cumulativeMRR += monthData.netMRRChange;
      monthData.totalMRR = cumulativeMRR;
      
      cumulativeCustomers += monthData.newCustomers;
      monthData.totalCustomers = cumulativeCustomers;

      forecast.monthlyForecasts.push(monthData);
    }

    // Calculate summary metrics
    forecast.summary.totalMRR = cumulativeMRR;
    forecast.summary.totalARR = cumulativeMRR * 12;
    forecast.summary.totalCustomers = cumulativeCustomers;
    
    // Calculate average LTV
    const totalRevenue = forecast.monthlyForecasts.reduce((sum, month) => sum + month.totalMRR, 0);
    forecast.summary.avgLTV = cumulativeCustomers > 0 ? totalRevenue / cumulativeCustomers : 0;

    // Channel contributions
    Object.entries(channelCustomers).forEach(([channel, customers]) => {
      const contribution = customers / cumulativeCustomers;
      forecast.summary.channelContributions[channel] = {
        customers,
        percentage: contribution * 100,
        ltvMultiplier: ltvMultipliers[channel] || 1.0
      };
    });

    return forecast;
  },

  async saveRevenueForecast(allocationResultId, revenueConfigId, forecast) {
    // Clear existing forecasts for this configuration
    await pool.query(
      'DELETE FROM revenue_forecasts WHERE allocation_result_id = $1 AND revenue_config_id = $2',
      [allocationResultId, revenueConfigId]
    );

    // Insert new forecast data
    const insertPromises = forecast.monthlyForecasts.map(monthData => {
      const query = `
        INSERT INTO revenue_forecasts 
        (allocation_result_id, revenue_config_id, month, new_revenue, renewal_revenue, 
         upgrade_revenue, churn_revenue, net_mrr_change, total_mrr, channel_contributions)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      `;
      
      return pool.query(query, [
        allocationResultId,
        revenueConfigId,
        monthData.month,
        monthData.newRevenue,
        monthData.renewalRevenue,
        monthData.upgradeRevenue,
        monthData.churnRevenue,
        monthData.netMRRChange,
        monthData.totalMRR,
        JSON.stringify(monthData.channelBreakdown)
      ]);
    });

    await Promise.all(insertPromises);
    return forecast;
  },

  async getRevenueForecast(allocationResultId, revenueConfigId) {
    const query = `
      SELECT * FROM revenue_forecasts 
      WHERE allocation_result_id = $1 AND revenue_config_id = $2
      ORDER BY month
    `;
    
    const result = await pool.query(query, [allocationResultId, revenueConfigId]);
    return result.rows;
  }
};

module.exports = revenueService;