const express = require('express');
const router = express.Router();
const channelController = require('../controllers/channelController');

router.get('/', channelController.getAllChannels);
router.get('/:id', channelController.getChannelById);
router.get('/:id/configs', channelController.getChannelConfigs);
router.get('/content/phases', channelController.getContentPhases);

module.exports = router;