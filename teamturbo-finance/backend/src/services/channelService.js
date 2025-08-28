const { pool } = require('../models/database');

const channelService = {
  async getAllChannels() {
    const query = `
      SELECT ct.*, 
        COUNT(cc.id) as config_count,
        MIN(cc.budget_min) as min_budget,
        MAX(cc.budget_max) as max_budget,
        MIN(cc.cac_min) as min_cac,
        MAX(cc.cac_max) as max_cac
      FROM channel_types ct
      LEFT JOIN channel_configs cc ON ct.id = cc.channel_type_id
      GROUP BY ct.id
      ORDER BY ct.id
    `;
    const result = await pool.query(query);
    return result.rows;
  },

  async getChannelById(id) {
    const query = 'SELECT * FROM channel_types WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  async getChannelConfigs(channelTypeId) {
    const query = `
      SELECT * FROM channel_configs 
      WHERE channel_type_id = $1
      ORDER BY budget_min
    `;
    const result = await pool.query(query, [channelTypeId]);
    return result.rows;
  },

  async getContentPhases() {
    const query = 'SELECT * FROM content_phases ORDER BY month_start';
    const result = await pool.query(query);
    return result.rows;
  },

  async getChannelByName(name) {
    const query = 'SELECT * FROM channel_types WHERE name = $1';
    const result = await pool.query(query, [name]);
    return result.rows[0];
  }
};

module.exports = channelService;