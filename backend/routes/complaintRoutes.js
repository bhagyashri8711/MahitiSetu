const express = require('express');
const { body } = require('express-validator');
const {
  fileComplaint,
  trackComplaint,
  getActionTakenComplaints,
  searchComplaints,
  getComplaints,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { protect, authorize, optionalProtect } = require('../middleware/authMiddleware');
const { uploadEvidence } = require('../middleware/uploadMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// Public: List real complaints with action taken or resolved
router.get('/action-taken', getActionTakenComplaints);

// Public: Search complaints by Tracking ID, Project Code, or Project Title
router.get('/search', searchComplaints);

// Public: Track complaint by unique tracking ID
router.get('/track/:trackingId', trackComplaint);

// Public / Citizen: File a complaint with photo / document evidence upload (Officials/Admins restricted)
router.post(
  '/',
  optionalProtect,
  uploadEvidence.array('evidence', 5),
  validate([
    body('projectId').notEmpty().withMessage('Associated project ID is required'),
    body('category').notEmpty().withMessage('Complaint category is required'),
    body('subject').notEmpty().withMessage('Complaint subject is required'),
    body('description').isLength({ min: 10 }).withMessage('Description must be at least 10 characters long'),
  ]),
  fileComplaint
);

// Protected: View list of complaints (Officers and Admins)
router.get('/', protect, authorize('official', 'admin', 'auditor'), getComplaints);

// Protected: Update complaint status, assign inspection officer, resolve complaint
router.put('/:id/status', protect, authorize('official', 'admin'), updateComplaintStatus);

module.exports = router;

