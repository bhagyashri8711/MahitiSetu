const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Register a new user (Citizen or Official)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, department, designation } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return sendResponse(res, 400, 'User with this email already exists');
    }

    // Citizens can self-register; Official/Admin can be set up or registered with verification
    const assignedRole = role && ['citizen', 'official'].includes(role) ? role : 'citizen';

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: assignedRole,
      department: assignedRole === 'official' ? department : null,
      designation: assignedRole === 'official' ? designation : '',
    });

    const token = generateToken(user._id, user.role);

    return sendResponse(
      res,
      201,
      'Registration successful',
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          department: user.department,
        },
        token,
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendResponse(res, 400, 'Please provide email and password');
    }

    const user = await User.findOne({ email }).select('+password').populate('department', 'name code');
    if (!user || !(await user.matchPassword(password))) {
      return sendResponse(res, 401, 'Invalid email or password credentials');
    }

    const token = generateToken(user._id, user.role);

    return sendResponse(
      res,
      200,
      'Login successful',
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          department: user.department,
          designation: user.designation,
        },
        token,
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('department', 'name code ministry');
    return sendResponse(res, 200, 'User profile retrieved', user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};

