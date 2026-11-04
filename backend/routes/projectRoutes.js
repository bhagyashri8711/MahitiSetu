const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  uploadProjectPhotos,
  uploadProjectDocuments,
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadEvidence, uploadDocuments } = require('../middleware/uploadMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// Public routes
router.get('/', getProjects);
router.get('/:id', getProjectById);

// Protected routes (Government Officials and System Administrators)
router.post(
  '/',
  protect,
  authorize('official', 'admin'),
  validate([
    body('title').notEmpty().withMessage('Project title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('department').notEmpty().withMessage('Department is required'),
    body('sanctionedBudget').isNumeric().withMessage('Sanctioned budget must be a number'),
    body('sanctionOrderNo').notEmpty().withMessage('Sanction order number is required'),
  ]),
  createProject
);

router.put('/:id', protect, authorize('official', 'admin'), updateProject);

// Cloudinary upload routes for site inspection progress photos
router.post(
  '/:id/photos',
  protect,
  authorize('official', 'admin', 'auditor'),
  uploadEvidence.array('photos', 5),
  uploadProjectPhotos
);

// Cloudinary upload routes for official sanction orders & tender PDFs
router.post(
  '/:id/documents',
  protect,
  authorize('official', 'admin'),
  uploadDocuments.array('documents', 5),
  uploadProjectDocuments
);

module.exports = router;

