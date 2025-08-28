const express = require('express');
const router = express.Router();
const financialController = require('../controllers/financialController');

// Dashboard
router.get('/dashboard', financialController.getDashboard);
router.post('/comprehensive-analysis', financialController.generateComprehensiveAnalysis);

// Company Profile
router.put('/company-profile', financialController.updateCompanyProfile);

// HR Configuration
router.get('/hr-configuration', financialController.getHRConfiguration);
router.put('/hr-configuration', financialController.updateHRConfiguration);

// Operational Configuration
router.get('/operational-configuration', financialController.getOperationalConfiguration);
router.put('/operational-configuration', financialController.updateOperationalConfiguration);

module.exports = router;