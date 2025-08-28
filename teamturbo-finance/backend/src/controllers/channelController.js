const channelService = require('../services/channelService');

const channelController = {
  async getAllChannels(req, res) {
    try {
      const channels = await channelService.getAllChannels();
      res.json(channels);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getChannelById(req, res) {
    try {
      const { id } = req.params;
      const channel = await channelService.getChannelById(id);
      if (!channel) {
        return res.status(404).json({ error: 'Channel not found' });
      }
      res.json(channel);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getChannelConfigs(req, res) {
    try {
      const { id } = req.params;
      const configs = await channelService.getChannelConfigs(id);
      res.json(configs);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async getContentPhases(req, res) {
    try {
      const phases = await channelService.getContentPhases();
      res.json(phases);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = channelController;