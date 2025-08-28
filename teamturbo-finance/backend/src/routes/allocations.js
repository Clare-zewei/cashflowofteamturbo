const express = require('express');
const router = express.Router();
const allocationController = require('../controllers/allocationController');

router.post('/calculate', allocationController.calculateAllocation);
router.get('/results/:configId', allocationController.getAllocationResults);
router.post('/optimize', allocationController.optimizeAllocation);

module.exports = router;