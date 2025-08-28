const { pool } = require('../models/database');

const configurationService = {
  async getAllConfigurations(userId) {
    let query = 'SELECT * FROM user_configurations';
    const params = [];
    
    if (userId) {
      query += ' WHERE user_id = $1';
      params.push(userId);
    }
    
    query += ' ORDER BY created_at DESC';
    const result = await pool.query(query, params);
    return result.rows;
  },

  async getConfigurationById(id) {
    const query = 'SELECT * FROM user_configurations WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  async createConfiguration(data) {
    const { userId, configName, totalBudget, configData } = data;
    
    const query = `
      INSERT INTO user_configurations 
      (user_id, config_name, total_budget, config_data)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      userId || 'default',
      configName,
      totalBudget,
      JSON.stringify(configData)
    ]);
    
    return result.rows[0];
  },

  async updateConfiguration(id, data) {
    const { configName, totalBudget, configData } = data;
    
    const query = `
      UPDATE user_configurations
      SET config_name = $1, 
          total_budget = $2,
          config_data = $3,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $4
      RETURNING *
    `;
    
    const result = await pool.query(query, [
      configName,
      totalBudget,
      JSON.stringify(configData),
      id
    ]);
    
    return result.rows[0];
  },

  async deleteConfiguration(id) {
    const query = 'DELETE FROM user_configurations WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
};

module.exports = configurationService;