const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');
const redis = require('redis');

dotenv.config();

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const redisClient = redis.createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

const connectServices = async () => {
  try {
    await redisClient.connect();
    console.log('Connected to Redis');
    
    const dbTest = await pool.query('SELECT NOW()');
    console.log('Connected to PostgreSQL:', dbTest.rows[0].now);
  } catch (error) {
    console.error('Error connecting to services:', error);
  }
};

connectServices();

app.get('/api/health', async (req, res) => {
  try {
    const dbStatus = await pool.query('SELECT 1');
    const redisStatus = await redisClient.ping();
    
    res.json({
      status: 'healthy',
      services: {
        database: dbStatus.rows.length > 0 ? 'connected' : 'disconnected',
        redis: redisStatus === 'PONG' ? 'connected' : 'disconnected'
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});

const channelRoutes = require('./routes/channels');
const configurationRoutes = require('./routes/configurations');
const allocationRoutes = require('./routes/allocations');
const revenueRoutes = require('./routes/revenue');
const financialRoutes = require('./routes/financial');

app.use('/api/channels', channelRoutes);
app.use('/api/configurations', configurationRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/revenue', revenueRoutes);
app.use('/api/financial', financialRoutes);

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});

module.exports = { pool, redisClient };