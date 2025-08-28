const { pool } = require('../models/database');
const { redisClient } = require('../utils/redis');
const channelService = require('./channelService');

const allocationService = {
  async calculateAllocation(totalBudget, configuration, timeFrame = 12) {
    const results = {
      totalBudget,
      timeFrame,
      channels: [],
      summary: {
        totalAllocated: 0,
        totalUsers: 0,
        weightedCAC: 0,
        timeline: []
      },
      recommendations: []
    };

    for (const [channelName, channelConfig] of Object.entries(configuration)) {
      const budget = totalBudget * (channelConfig.percentage / 100);
      
      if (channelName === 'Content Marketing + SEO') {
        const contentResult = await this.calculateContentMarketing(
          budget, 
          timeFrame, 
          channelConfig
        );
        results.channels.push(contentResult);
      } else {
        const channelResult = await this.calculateChannel(
          channelName, 
          budget
        );
        results.channels.push(channelResult);
      }
    }

    results.summary = this.calculateSummary(results.channels, timeFrame);
    results.recommendations = this.generateRecommendations(results);
    
    const cacheKey = `allocation:${totalBudget}:${JSON.stringify(configuration)}`;
    await redisClient.setEx(cacheKey, 900, JSON.stringify(results));
    
    return results;
  },

  async calculateChannel(channelName, budget) {
    const channel = await channelService.getChannelByName(channelName);
    const configs = await channelService.getChannelConfigs(channel.id);
    
    let remainingBudget = budget;
    let totalUsers = 0;
    let weightedCAC = 0;
    const tiers = [];

    for (const config of configs) {
      if (remainingBudget <= 0) break;
      
      const tierMin = parseFloat(config.budget_min || 0);
      const tierMax = config.budget_max ? parseFloat(config.budget_max) : null;
      
      // Calculate how much budget to allocate to this tier
      let tierBudget;
      if (tierMax) {
        // For tiers with a max, use the tier range
        const tierRange = tierMax - tierMin;
        tierBudget = Math.min(remainingBudget, tierRange);
      } else {
        // For unlimited tiers, use all remaining budget
        tierBudget = remainingBudget;
      }
      
      if (tierBudget <= 0) break;
      
      const cacMin = parseFloat(config.cac_min);
      const cacMax = config.cac_max ? parseFloat(config.cac_max) : cacMin;
      const avgCAC = (cacMin + cacMax) / 2;
      const users = Math.floor(tierBudget / avgCAC);
      
      tiers.push({
        tier: config.tier_name,
        budget: tierBudget,
        users,
        cac: avgCAC,
        efficiency: users > 0 ? (users / tierBudget * 1000) : 0
      });
      
      totalUsers += users;
      weightedCAC += avgCAC * users;
      remainingBudget -= tierBudget;
    }

    return {
      channel: channelName,
      allocatedBudget: budget,
      expectedUsers: totalUsers,
      averageCAC: totalUsers > 0 ? weightedCAC / totalUsers : 0,
      tiers,
      category: channel.category,
      acquisitionTime: channel.acquisition_time
    };
  },

  async calculateContentMarketing(budget, timeFrame, config) {
    const phases = await channelService.getContentPhases();
    const monthlyBudget = budget / timeFrame;
    const results = {
      channel: 'Content Marketing + SEO',
      allocatedBudget: budget,
      expectedUsers: 0,
      averageCAC: 0,
      phases: [],
      category: 'brand_investment',
      acquisitionTime: 'Phased effectiveness over 12+ months'
    };

    let totalUsers = 0;
    let totalCACSum = 0;

    for (let month = 1; month <= timeFrame; month++) {
      const phase = phases.find(p => 
        month >= p.month_start && 
        (!p.month_end || month <= p.month_end)
      );
      
      if (phase) {
        const cac = config.customPhases?.[phase.phase_name]?.cac || phase.preset_cac;
        const users = config.customPhases?.[phase.phase_name]?.users || phase.preset_users_per_month;
        
        const monthResult = {
          month,
          phase: phase.phase_name,
          budget: monthlyBudget,
          users,
          cac,
          totalInvestment: month * monthlyBudget
        };
        
        results.phases.push(monthResult);
        totalUsers += users;
        totalCACSum += cac * users;
      }
    }

    results.expectedUsers = totalUsers;
    results.averageCAC = totalUsers > 0 ? totalCACSum / totalUsers : 0;
    
    return results;
  },

  calculateSummary(channels, timeFrame) {
    const summary = {
      totalAllocated: 0,
      totalUsers: 0,
      weightedCAC: 0,
      timeline: [],
      channelBreakdown: []
    };

    for (const channel of channels) {
      summary.totalAllocated += channel.allocatedBudget;
      summary.totalUsers += channel.expectedUsers;
      
      summary.channelBreakdown.push({
        name: channel.channel,
        budget: channel.allocatedBudget,
        users: channel.expectedUsers,
        cac: channel.averageCAC,
        percentage: (channel.allocatedBudget / summary.totalAllocated * 100).toFixed(1)
      });
    }

    summary.weightedCAC = summary.totalUsers > 0 
      ? summary.totalAllocated / summary.totalUsers 
      : 0;

    for (let month = 1; month <= timeFrame; month++) {
      const monthData = {
        month,
        users: 0,
        budget: 0,
        channels: []
      };

      for (const channel of channels) {
        if (channel.phases) {
          const phase = channel.phases.find(p => p.month === month);
          if (phase) {
            monthData.users += phase.users;
            monthData.budget += phase.budget;
            monthData.channels.push({
              name: channel.channel,
              users: phase.users,
              phase: phase.phase
            });
          }
        } else {
          const monthlyUsers = Math.round(channel.expectedUsers / timeFrame);
          const monthlyBudget = channel.allocatedBudget / timeFrame;
          monthData.users += monthlyUsers;
          monthData.budget += monthlyBudget;
          monthData.channels.push({
            name: channel.channel,
            users: monthlyUsers
          });
        }
      }

      summary.timeline.push(monthData);
    }

    return summary;
  },

  generateRecommendations(results) {
    const recommendations = [];
    const { channels, summary } = results;

    const directResponsePercentage = channels
      .filter(c => c.category === 'direct_response')
      .reduce((sum, c) => sum + c.allocatedBudget, 0) / summary.totalAllocated;

    if (directResponsePercentage > 0.7) {
      recommendations.push({
        type: 'warning',
        message: 'Over 70% of budget allocated to direct response channels. Consider diversifying for long-term growth.',
        priority: 'high'
      });
    }

    const highCACChannels = channels.filter(c => c.averageCAC > summary.weightedCAC * 1.5);
    if (highCACChannels.length > 0) {
      recommendations.push({
        type: 'optimization',
        message: `Channels with high CAC: ${highCACChannels.map(c => c.channel).join(', ')}. Consider reallocating budget.`,
        priority: 'medium'
      });
    }

    const contentChannel = channels.find(c => c.channel === 'Content Marketing + SEO');
    if (!contentChannel || contentChannel.allocatedBudget < summary.totalAllocated * 0.15) {
      recommendations.push({
        type: 'suggestion',
        message: 'Consider allocating at least 15% to Content Marketing for long-term sustainable growth.',
        priority: 'low'
      });
    }

    if (summary.weightedCAC < 500) {
      recommendations.push({
        type: 'positive',
        message: 'Excellent CAC efficiency! Current allocation is well-optimized.',
        priority: 'info'
      });
    }

    return recommendations;
  },

  async getAllocationResults(configId) {
    const query = `
      SELECT ar.*, ct.name as channel_name, ct.category
      FROM allocation_results ar
      JOIN channel_types ct ON ar.channel_type_id = ct.id
      WHERE ar.configuration_id = $1
      ORDER BY ar.allocated_budget DESC
    `;
    
    const result = await pool.query(query, [configId]);
    return result.rows;
  },

  async optimizeAllocation(totalBudget, targetCAC, constraints = {}) {
    const channels = await channelService.getAllChannels();
    const optimizedConfig = {};
    
    const sortedChannels = channels.sort((a, b) => {
      const cacA = (a.min_cac + a.max_cac) / 2;
      const cacB = (b.min_cac + b.max_cac) / 2;
      return cacA - cacB;
    });

    let remainingBudget = totalBudget;
    let allocatedPercentage = 0;

    for (const channel of sortedChannels) {
      if (remainingBudget <= 0) break;
      
      const avgCAC = (channel.min_cac + channel.max_cac) / 2;
      if (targetCAC && avgCAC > targetCAC) continue;
      
      const maxAllocation = constraints[channel.name]?.max || 0.4;
      const minAllocation = constraints[channel.name]?.min || 0.05;
      
      let percentage = Math.min(
        maxAllocation,
        Math.max(minAllocation, remainingBudget / totalBudget)
      );
      
      if (allocatedPercentage + percentage > 1) {
        percentage = 1 - allocatedPercentage;
      }
      
      optimizedConfig[channel.name] = {
        percentage: percentage * 100,
        usePreset: true
      };
      
      allocatedPercentage += percentage;
      remainingBudget -= totalBudget * percentage;
    }

    return await this.calculateAllocation(totalBudget, optimizedConfig);
  }
};

module.exports = allocationService;