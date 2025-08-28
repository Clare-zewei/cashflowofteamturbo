const { pool } = require('../models/database');
const { redisClient } = require('../utils/redis');

const financialService = {
  // Company Profile Management
  async getCompanyProfile(userId = 'default') {
    const query = `
      SELECT * FROM company_profiles 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  },

  async updateCompanyProfile(userId = 'default', profileData) {
    const {
      companyName,
      currentMRR,
      currentCustomers,
      currentCash,
      monthlyBurnRate,
      foundedDate,
      industry
    } = profileData;

    const query = `
      INSERT INTO company_profiles 
      (user_id, company_name, current_mrr, current_customers, current_cash, 
       monthly_burn_rate, founded_date, industry)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (user_id) 
      DO UPDATE SET
        company_name = EXCLUDED.company_name,
        current_mrr = EXCLUDED.current_mrr,
        current_customers = EXCLUDED.current_customers,
        current_cash = EXCLUDED.current_cash,
        monthly_burn_rate = EXCLUDED.monthly_burn_rate,
        founded_date = EXCLUDED.founded_date,
        industry = EXCLUDED.industry,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId,
      companyName,
      currentMRR,
      currentCustomers,
      currentCash,
      monthlyBurnRate,
      foundedDate,
      industry
    ]);
    
    return result.rows[0];
  },

  // HR Configuration Management
  async getHRConfiguration(userId = 'default') {
    const query = `
      SELECT * FROM hr_configurations 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  },

  async updateHRConfiguration(userId = 'default', hrData) {
    const { configName, currentTeam, benefitsRate, expansionTriggers } = hrData;

    const query = `
      INSERT INTO hr_configurations 
      (user_id, config_name, current_team, benefits_rate, expansion_triggers)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (user_id) 
      DO UPDATE SET
        config_name = EXCLUDED.config_name,
        current_team = EXCLUDED.current_team,
        benefits_rate = EXCLUDED.benefits_rate,
        expansion_triggers = EXCLUDED.expansion_triggers,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId,
      configName,
      JSON.stringify(currentTeam),
      benefitsRate,
      JSON.stringify(expansionTriggers)
    ]);
    
    return result.rows[0];
  },

  // Operational Configuration Management
  async getOperationalConfiguration(userId = 'default') {
    const query = `
      SELECT * FROM operational_configurations 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows[0];
  },

  async updateOperationalConfiguration(userId = 'default', opData) {
    const { configName, fixedCosts, variableCosts } = opData;

    const query = `
      INSERT INTO operational_configurations 
      (user_id, config_name, fixed_costs, variable_costs)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id) 
      DO UPDATE SET
        config_name = EXCLUDED.config_name,
        fixed_costs = EXCLUDED.fixed_costs,
        variable_costs = EXCLUDED.variable_costs,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId,
      configName,
      JSON.stringify(fixedCosts),
      JSON.stringify(variableCosts)
    ]);
    
    return result.rows[0];
  },

  // Financial Analysis
  async generateFinancialAnalysis(revenueForecast, allocationResults, hrConfig, opConfig, companyProfile) {
    const analysis = {
      timeFrame: revenueForecast.timeFrame,
      monthlyAnalysis: [],
      summary: {
        breakEvenMonth: null,
        cashFlowPositiveMonth: null,
        totalRevenue: 0,
        totalCosts: 0,
        netProfit: 0,
        maxCashNeeded: 0,
        endingCash: 0
      },
      recommendations: [],
      alerts: []
    };

    let cumulativeCash = parseFloat(companyProfile.current_cash || 0);
    let currentMRR = parseFloat(companyProfile.current_mrr || 0);
    let totalCustomers = parseInt(companyProfile.current_customers || 0);
    let teamExpansions = [];

    const marketingBudget = allocationResults.totalBudget;
    const monthlyMarketingCost = marketingBudget / 12;

    for (let month = 1; month <= revenueForecast.timeFrame; month++) {
      const revMonth = revenueForecast.monthlyForecasts[month - 1];
      const monthAnalysis = {
        month,
        revenue: revMonth ? revMonth.totalMRR : currentMRR,
        marketingCosts: monthlyMarketingCost,
        hrCosts: 0,
        operationalCosts: 0,
        totalCosts: 0,
        netProfit: 0,
        cashFlow: 0,
        cumulativeCash: 0,
        totalCustomers: revMonth ? revMonth.totalCustomers : totalCustomers,
        mrr: revMonth ? revMonth.totalMRR : currentMRR,
        teamSize: 0,
        alerts: []
      };

      if (revMonth) {
        currentMRR = revMonth.totalMRR;
        totalCustomers = revMonth.totalCustomers;
      }

      // Calculate HR costs
      let baseTeamCost = 0;
      hrConfig.current_team.forEach(member => {
        baseTeamCost += member.salary * member.count;
      });

      // Check for team expansions
      hrConfig.expansion_triggers.forEach(trigger => {
        if (currentMRR >= trigger.mrr_threshold) {
          const alreadyExpanded = teamExpansions.some(exp => 
            exp.role === trigger.role && exp.mrr_threshold === trigger.mrr_threshold
          );
          
          if (!alreadyExpanded) {
            baseTeamCost += trigger.salary;
            teamExpansions.push({
              month,
              role: trigger.role,
              salary: trigger.salary,
              mrr_threshold: trigger.mrr_threshold
            });
            
            monthAnalysis.alerts.push({
              type: 'team_expansion',
              message: `Recommended: Hire ${trigger.role} (MRR: $${currentMRR.toLocaleString()})`
            });
          }
        }
      });

      monthAnalysis.hrCosts = baseTeamCost * (1 + parseFloat(hrConfig.benefits_rate));
      monthAnalysis.teamSize = hrConfig.current_team.reduce((sum, member) => sum + member.count, 0) + 
                              teamExpansions.length;

      // Calculate operational costs
      let fixedOpCosts = 0;
      opConfig.fixed_costs.forEach(cost => {
        fixedOpCosts += cost.monthly_cost;
      });

      let variableOpCosts = 0;
      opConfig.variable_costs.forEach(cost => {
        let costPerUser = cost.cost_per_user;
        
        // Apply tier breakpoints
        if (cost.tier_breakpoints && cost.tier_breakpoints.length > 0) {
          for (const breakpoint of cost.tier_breakpoints) {
            if (totalCustomers >= breakpoint.users) {
              costPerUser = breakpoint.cost_per_user;
            }
          }
        }
        
        variableOpCosts += totalCustomers * costPerUser;
      });

      monthAnalysis.operationalCosts = fixedOpCosts + variableOpCosts;

      // Calculate totals
      monthAnalysis.totalCosts = monthAnalysis.marketingCosts + monthAnalysis.hrCosts + monthAnalysis.operationalCosts;
      monthAnalysis.netProfit = monthAnalysis.revenue - monthAnalysis.totalCosts;
      monthAnalysis.cashFlow = monthAnalysis.netProfit;
      cumulativeCash += monthAnalysis.cashFlow;
      monthAnalysis.cumulativeCash = cumulativeCash;

      // Check for break-even
      if (!analysis.summary.breakEvenMonth && monthAnalysis.netProfit >= 0) {
        analysis.summary.breakEvenMonth = month;
      }

      // Check for cash flow positive
      if (!analysis.summary.cashFlowPositiveMonth && monthAnalysis.cashFlow >= 0) {
        analysis.summary.cashFlowPositiveMonth = month;
      }

      // Cash runway warnings
      if (cumulativeCash <= monthAnalysis.totalCosts * 6) {
        monthAnalysis.alerts.push({
          type: 'cash_flow',
          message: `Cash runway warning: ${Math.round(cumulativeCash / monthAnalysis.totalCosts)} months remaining`
        });
      }

      // Content marketing phase alerts
      if (revMonth && revMonth.channelBreakdown['Content Marketing + SEO']) {
        if (month === 7) {
          monthAnalysis.alerts.push({
            type: 'content_phase',
            message: 'Content marketing enters growth phase! CAC improvement expected.'
          });
        } else if (month === 13) {
          monthAnalysis.alerts.push({
            type: 'content_phase',
            message: 'Content marketing reaches maturity! Optimal CAC achieved.'
          });
        }
      }

      analysis.monthlyAnalysis.push(monthAnalysis);
    }

    // Calculate summary
    analysis.summary.totalRevenue = analysis.monthlyAnalysis.reduce((sum, month) => sum + month.revenue, 0);
    analysis.summary.totalCosts = analysis.monthlyAnalysis.reduce((sum, month) => sum + month.totalCosts, 0);
    analysis.summary.netProfit = analysis.summary.totalRevenue - analysis.summary.totalCosts;
    analysis.summary.endingCash = cumulativeCash;
    analysis.summary.maxCashNeeded = Math.max(...analysis.monthlyAnalysis.map(m => -m.cumulativeCash).filter(v => v > 0), 0);

    // Generate recommendations
    this.generateRecommendations(analysis, allocationResults);

    return analysis;
  },

  generateRecommendations(analysis, allocationResults) {
    // Cash flow recommendations
    if (analysis.summary.endingCash < 0) {
      analysis.recommendations.push({
        type: 'critical',
        category: 'cash_flow',
        message: 'Consider raising additional funding or reducing costs to avoid cash shortage',
        priority: 'high'
      });
    }

    if (!analysis.summary.breakEvenMonth || analysis.summary.breakEvenMonth > 24) {
      analysis.recommendations.push({
        type: 'warning',
        category: 'profitability',
        message: 'Break-even point beyond 24 months. Consider optimizing unit economics',
        priority: 'medium'
      });
    }

    // Marketing efficiency recommendations
    const avgCAC = allocationResults.summary.weightedCAC;
    if (avgCAC > 1000) {
      analysis.recommendations.push({
        type: 'optimization',
        category: 'marketing',
        message: 'High average CAC. Consider reallocating budget to more efficient channels',
        priority: 'medium'
      });
    }

    // Team scaling recommendations
    const finalMonth = analysis.monthlyAnalysis[analysis.monthlyAnalysis.length - 1];
    if (finalMonth.mrr > 100000 && finalMonth.teamSize < 15) {
      analysis.recommendations.push({
        type: 'growth',
        category: 'team',
        message: 'MRR growth suggests readiness for aggressive team scaling',
        priority: 'low'
      });
    }

    // Positive indicators
    if (analysis.summary.breakEvenMonth && analysis.summary.breakEvenMonth <= 18) {
      analysis.recommendations.push({
        type: 'positive',
        category: 'profitability',
        message: `Strong unit economics! Break-even achieved in month ${analysis.summary.breakEvenMonth}`,
        priority: 'info'
      });
    }
  },

  async saveFinancialAnalysis(analysisData) {
    // Clear existing analysis
    await pool.query('DELETE FROM financial_analyses WHERE revenue_forecast_id = $1', 
      [analysisData.revenueForecastId]);

    // Insert new analysis
    const insertPromises = analysisData.monthlyAnalysis.map(monthData => {
      const query = `
        INSERT INTO financial_analyses 
        (revenue_forecast_id, hr_config_id, operational_config_id, month,
         total_revenue, marketing_costs, hr_costs, operational_costs, 
         net_profit, cash_flow, cumulative_cash, metrics)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `;
      
      return pool.query(query, [
        analysisData.revenueForecastId,
        analysisData.hrConfigId,
        analysisData.operationalConfigId,
        monthData.month,
        monthData.revenue,
        monthData.marketingCosts,
        monthData.hrCosts,
        monthData.operationalCosts,
        monthData.netProfit,
        monthData.cashFlow,
        monthData.cumulativeCash,
        JSON.stringify({
          teamSize: monthData.teamSize,
          totalCustomers: monthData.totalCustomers,
          alerts: monthData.alerts
        })
      ]);
    });

    await Promise.all(insertPromises);
    return analysisData;
  }
};

module.exports = financialService;