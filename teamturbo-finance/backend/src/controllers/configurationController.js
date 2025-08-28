const configurationService = require('../services/configurationService');

const configurationController = {
  async getAllConfigurations(req, res) {
    try {
      const { userId } = req.query;
      const configurations = await configurationService.getAllConfigurations(userId);
      res.json(configurations);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getConfigurationById(req, res) {
    try {
      const { id } = req.params;
      const configuration = await configurationService.getConfigurationById(id);
      if (!configuration) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.json(configuration);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async createConfiguration(req, res) {
    try {
      const configuration = await configurationService.createConfiguration(req.body);
      res.status(201).json(configuration);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async updateConfiguration(req, res) {
    try {
      const { id } = req.params;
      const configuration = await configurationService.updateConfiguration(id, req.body);
      if (!configuration) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.json(configuration);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async deleteConfiguration(req, res) {
    try {
      const { id } = req.params;
      const result = await configurationService.deleteConfiguration(id);
      if (!result) {
        return res.status(404).json({ error: 'Configuration not found' });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = configurationController;