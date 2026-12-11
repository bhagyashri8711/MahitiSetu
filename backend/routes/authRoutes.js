const express = require('express');
const { body } = require('express-validator');
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validateMiddleware');

const router = express.Router();

// Registration route
router.post(
  '/register',
  validate([
    body('name').notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    body('voterId')
      .optional({ checkFalsy: true })
      .matches(/^[A-Za-z]{3}[0-9]{7}$/)
      .withMessage('Voter ID (EPIC No) must consist of 3 letters followed by 7 digits (e.g. KRN1982341)'),
  ]),
  registerUser
);

// Login route (supports Voter ID / EPIC, Email, or Official KGID)
router.post(
  '/login',
  validate([
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  loginUser
);

// Profile route
router.get('/me', protect, getMe);

module.exports = router;

