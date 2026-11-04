const express = require('express');
const { getTransparencyOverview } = require('../controllers/analyticsController');

const router = express.Router();

// Public: Get high level transparency dashboard analytics
router.get('/transparency', getTransparencyOverview);

module.exports = router;

