const express = require('express');
const router = express.Router();
const configurationController = require('../controllers/configurationController');

router.get('/', configurationController.getAllConfigurations);
router.get('/:id', configurationController.getConfigurationById);
router.post('/', configurationController.createConfiguration);
router.put('/:id', configurationController.updateConfiguration);
router.delete('/:id', configurationController.deleteConfiguration);

module.exports = router;