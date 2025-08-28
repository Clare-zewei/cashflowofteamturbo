const financialService = require('../services/financialService');
const revenueService = require('../services/revenueService');
const allocationService = require('../services/allocationService');

const financialController = {
  // Dashboard endpoints
  async getDashboard(req, res) {
    try {
      const { userId = 'default' } = req.query;
      
      const [companyProfile, hrConfig, opConfig, revenueConfig] = await Promise.all([
        financialService.getCompanyProfile(userId),
        financialService.getHRConfiguration(userId),
        financialService.getOperationalConfiguration(userId),
        revenueService.getRevenueConfiguration(userId)
      ]);

      // Calculate current metrics
      const currentMRR = parseFloat(companyProfile?.current_mrr || 0);
      const currentCash = parseFloat(companyProfile?.current_cash || 0);
      const monthlyBurn = parseFloat(companyProfile?.monthly_burn_rate || 0);
      const cashRunway = monthlyBurn > 0 ? Math.floor(currentCash / monthlyBurn) : null;

      // Calculate team costs
      let currentTeamCost = 0;
      if (hrConfig?.current_team) {
        hrConfig.current_team.forEach(member => {
          currentTeamCost += member.salary * member.count;
        });
        currentTeamCost *= (1 + parseFloat(hrConfig.benefits_rate || 0.35));
      }

      const dashboard = {
        companyProfile,
        financialHealth: {
          currentMRR,
          projectedMRR: currentMRR, // Will be updated with forecast
          growthRate: 0, // Will be calculated
          burnRate: monthlyBurn,
          cashRunway: cashRunway,
          breakEvenPoint: null // Will be calculated
        },
        marketingMetrics: {
          averageCAC: 0, // Will be updated from allocation
          ltvCacRatio: 0, // Will be calculated
          marketingROI: 0, // Will be calculated
          monthlyAcquisitionTarget: 0 // Will be updated
        },
        teamMetrics: {
          currentTeamSize: hrConfig?.current_team?.reduce((sum, member) => sum + member.count, 0) || 0,
          currentTeamCost: currentTeamCost,
          nextExpansionMRR: financialController.getNextExpansionTrigger(hrConfig, currentMRR)
        },
        alerts: []
      };

      // Generate alerts
      if (cashRunway && cashRunway <= 6) {
        dashboard.alerts.push({
          type: 'critical',
          category: 'cash_flow',
          message: `Critical: Only ${cashRunway} months of runway remaining`,
          priority: 'high'
        });
      }

      res.json(dashboard);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateCompanyProfile(req, res) {
    try {
      const { userId = 'default' } = req.query;
      const profile = await financialService.updateCompanyProfile(userId, req.body);
      res.json(profile);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getHRConfiguration(req, res) {
    try {
      const { userId = 'default' } = req.query;
      const config = await financialService.getHRConfiguration(userId);
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateHRConfiguration(req, res) {
    try {
      const { userId = 'default' } = req.query;
      const config = await financialService.updateHRConfiguration(userId, req.body);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async getOperationalConfiguration(req, res) {
    try {
      const { userId = 'default' } = req.query;
      const config = await financialService.getOperationalConfiguration(userId);
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateOperationalConfiguration(req, res) {
    try {
      const { userId = 'default' } = req.query;
      const config = await financialService.updateOperationalConfiguration(userId, req.body);
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async generateComprehensiveAnalysis(req, res) {
    try {
      const {
        totalBudget,
        allocationConfiguration,
        timeFrame = 36,
        userId = 'default'
      } = req.body;

      // Step 1: Marketing allocation
      const allocationResults = await allocationService.calculateAllocation(
        totalBudget,
        allocationConfiguration,
        Math.min(timeFrame, 12)
      );

      // Step 2: Revenue forecast
      const revenueConfig = await revenueService.getRevenueConfiguration(userId);
      const revenueForecast = await revenueService.calculateRevenueForecast(
        allocationResults,
        revenueConfig,
        timeFrame
      );

      // Step 3: Get cost configurations
      const [companyProfile, hrConfig, opConfig] = await Promise.all([
        financialService.getCompanyProfile(userId),
        financialService.getHRConfiguration(userId),
        financialService.getOperationalConfiguration(userId)
      ]);

      // Step 4: Generate financial analysis
      const financialAnalysis = await financialService.generateFinancialAnalysis(
        revenueForecast,
        allocationResults,
        hrConfig,
        opConfig,
        companyProfile
      );

      // Calculate enhanced dashboard metrics
      const enhancedDashboard = await financialController.calculateEnhancedMetrics(
        allocationResults,
        revenueForecast,
        financialAnalysis,
        companyProfile
      );

      res.json({
        allocationResults,
        revenueForecast,
        financialAnalysis,
        dashboard: enhancedDashboard,
        summary: {
          totalBudget,
          timeFrame,
          breakEvenMonth: financialAnalysis.summary.breakEvenMonth,
          endingMRR: revenueForecast.summary.totalMRR,
          endingCash: financialAnalysis.summary.endingCash,
          totalProfit: financialAnalysis.summary.netProfit
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async calculateEnhancedMetrics(allocationResults, revenueForecast, financialAnalysis, companyProfile) {
    const currentMRR = parseFloat(companyProfile.current_mrr || 0);
    const finalMonth = revenueForecast.monthlyForecasts[revenueForecast.monthlyForecasts.length - 1];
    const projectedMRR = finalMonth ? finalMonth.totalMRR : currentMRR;
    
    // Calculate growth rate (compound monthly growth rate)
    const months = revenueForecast.timeFrame;
    const growthRate = currentMRR > 0 ? 
      Math.pow(projectedMRR / currentMRR, 1/months) - 1 : 0;

    // Calculate LTV/CAC ratio
    const avgLTV = revenueForecast.summary.avgLTV;
    const avgCAC = allocationResults.summary.weightedCAC;
    const ltvCacRatio = avgCAC > 0 ? avgLTV / avgCAC : 0;

    // Calculate marketing ROI
    const totalMarketingCost = allocationResults.totalBudget;
    const additionalRevenue = projectedMRR - currentMRR;
    const marketingROI = totalMarketingCost > 0 ? 
      (additionalRevenue * 12) / totalMarketingCost : 0;

    return {
      financialHealth: {
        currentMRR,
        projectedMRR,
        growthRate: growthRate * 100, // Convert to percentage
        burnRate: parseFloat(companyProfile.monthly_burn_rate || 0),
        cashRunway: Math.floor(parseFloat(companyProfile.current_cash || 0) / parseFloat(companyProfile.monthly_burn_rate || 1)),
        breakEvenPoint: financialAnalysis.summary.breakEvenMonth
      },
      marketingMetrics: {
        averageCAC: avgCAC,
        ltvCacRatio,
        marketingROI,
        monthlyAcquisitionTarget: revenueForecast.summary.totalCustomers / months
      },
      predictions: {
        endingMRR: projectedMRR,
        endingARR: projectedMRR * 12,
        totalCustomers: revenueForecast.summary.totalCustomers,
        endingCash: financialAnalysis.summary.endingCash
      }
    };
  },

  getNextExpansionTrigger(hrConfig, currentMRR) {
    if (!hrConfig?.expansion_triggers) return null;
    
    const nextTrigger = hrConfig.expansion_triggers
      .filter(trigger => trigger.mrr_threshold > currentMRR)
      .sort((a, b) => a.mrr_threshold - b.mrr_threshold)[0];
    
    return nextTrigger ? {
      mrrTarget: nextTrigger.mrr_threshold,
      role: nextTrigger.role,
      cost: nextTrigger.salary
    } : null;
  }
};

module.exports = financialController;