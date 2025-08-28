const express = require('express');
const router = express.Router();
const revenueController = require('../controllers/revenueController');

router.get('/configuration', revenueController.getRevenueConfiguration);
router.put('/configuration', revenueController.updateRevenueConfiguration);
router.post('/forecast', revenueController.calculateRevenueForecast);
router.post('/integrated-forecast', revenueController.generateIntegratedForecast);
router.get('/forecast/:allocationId', revenueController.getRevenueForecastByAllocation);

module.exports = router;