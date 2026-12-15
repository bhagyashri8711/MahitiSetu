const express = require('express');
const { getTransparencyOverview, getAuditLogs } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public: Get high level transparency dashboard analytics
router.get('/transparency', getTransparencyOverview);

// Protected: Get administrative security audit trail logs (Official / Admin / Auditor only)
router.get('/audit-logs', protect, authorize('official', 'admin', 'auditor'), getAuditLogs);

module.exports = router;

