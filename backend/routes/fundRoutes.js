const express = require('express');
const { body } = require('express-validator');
const { getFundAllocations, disburseFund } = require('../controllers/fundController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// Public: View fund allocations & project expenditures
router.get('/', getFundAllocations);

// Protected: Disburse/record new fund installment
router.post(
  '/disburse',
  protect,
  authorize('official', 'admin', 'auditor'),
  validate([
    body('projectId').notEmpty().withMessage('Project ID is required'),
    body('releasedAmount').isNumeric().withMessage('Released amount must be a number'),
    body('referenceOrderNo').notEmpty().withMessage('Reference order number is required'),
  ]),
  disburseFund
);

module.exports = router;

