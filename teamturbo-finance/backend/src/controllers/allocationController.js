const allocationService = require('../services/allocationService');

const allocationController = {
  async calculateAllocation(req, res) {
    try {
      const { totalBudget, configuration, timeFrame } = req.body;
      
      if (!totalBudget || !configuration) {
        return res.status(400).json({ 
          error: 'Total budget and configuration are required' 
        });
      }

      const result = await allocationService.calculateAllocation(
        totalBudget,
        configuration,
        timeFrame || 12
      );
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getAllocationResults(req, res) {
    try {
      const { configId } = req.params;
      const results = await allocationService.getAllocationResults(configId);
      
      if (!results) {
        return res.status(404).json({ error: 'Results not found' });
      }
      
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async optimizeAllocation(req, res) {
    try {
      const { totalBudget, targetCAC, constraints } = req.body;
      
      if (!totalBudget) {
        return res.status(400).json({ error: 'Total budget is required' });
      }

      const optimizedResult = await allocationService.optimizeAllocation(
        totalBudget,
        targetCAC,
        constraints
      );
      
      res.json(optimizedResult);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = allocationController;