const revenueService = require('../services/revenueService');
const allocationService = require('../services/allocationService');

const revenueController = {
  async getRevenueConfiguration(req, res) {
    try {
      const { userId } = req.query;
      const config = await revenueService.getRevenueConfiguration(userId);
      
      if (!config) {
        return res.status(404).json({ error: 'Revenue configuration not found' });
      }
      
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async updateRevenueConfiguration(req, res) {
    try {
      const { userId } = req.query;
      const config = await revenueService.createRevenueConfiguration({
        userId,
        ...req.body
      });
      
      res.json(config);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async calculateRevenueForecast(req, res) {
    try {
      const { 
        allocationResults, 
        revenueConfigId, 
        timeFrame = 36,
        userId = 'default'
      } = req.body;

      let revenueConfig;
      if (revenueConfigId) {
        // Get specific config
        const query = 'SELECT * FROM revenue_configurations WHERE id = $1';
        const result = await pool.query(query, [revenueConfigId]);
        revenueConfig = result.rows[0];
      } else {
        // Get default config
        revenueConfig = await revenueService.getRevenueConfiguration(userId);
      }

      if (!revenueConfig) {
        return res.status(404).json({ error: 'Revenue configuration not found' });
      }

      const forecast = await revenueService.calculateRevenueForecast(
        allocationResults,
        revenueConfig,
        timeFrame
      );

      res.json(forecast);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getRevenueForecastByAllocation(req, res) {
    try {
      const { allocationId } = req.params;
      const { revenueConfigId } = req.query;
      
      const forecasts = await revenueService.getRevenueForecast(
        allocationId,
        revenueConfigId
      );
      
      res.json(forecasts);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async generateIntegratedForecast(req, res) {
    try {
      const {
        totalBudget,
        allocationConfiguration,
        timeFrame = 36,
        userId = 'default'
      } = req.body;

      // Step 1: Calculate marketing allocation
      const allocationResults = await allocationService.calculateAllocation(
        totalBudget,
        allocationConfiguration,
        Math.min(timeFrame, 12) // Marketing allocation typically for 12 months
      );

      // Step 2: Get revenue configuration
      const revenueConfig = await revenueService.getRevenueConfiguration(userId);
      if (!revenueConfig) {
        return res.status(404).json({ error: 'Revenue configuration not found' });
      }

      // Step 3: Calculate revenue forecast
      const revenueForecast = await revenueService.calculateRevenueForecast(
        allocationResults,
        revenueConfig,
        timeFrame
      );

      res.json({
        allocationResults,
        revenueForecast,
        integration: {
          totalBudget,
          timeFrame,
          configurationUsed: revenueConfig.id
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = revenueController;