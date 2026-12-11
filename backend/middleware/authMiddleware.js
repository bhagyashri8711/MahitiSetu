const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { inMemoryUsers } = require('../controllers/authController');

// Protect routes: verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mahitsetu_super_secret_jwt_key_2026_dev_env');

      if (mongoose.connection.readyState === 1) {
        try {
          req.user = await User.findById(decoded.id).select('-password');
        } catch (dbErr) {
          req.user = null;
        }
      }

      // If not found in DB or DB offline, check inMemoryUsers
      if (!req.user) {
        const memUser = inMemoryUsers?.find((u) => u._id === decoded.id || u._id === decoded.id?.toString());
        if (memUser) {
          req.user = {
            _id: memUser._id,
            name: memUser.name,
            email: memUser.email,
            role: memUser.role,
            department: memUser.department,
            designation: memUser.designation,
          };
        } else if (decoded.id) {
          // Token is cryptographically valid
          req.user = {
            _id: decoded.id,
            role: decoded.role || 'citizen',
            name: 'Citizen User',
          };
        }
      }

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'The user belonging to this token no longer exists.',
        });
      }

      next();
    } catch (error) {
      console.error('[AuthMiddleware] Token error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed or expired.',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no bearer token provided.',
    });
  }
};

// Role-based access control
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this route. Required: [${roles.join(', ')}]`,
      });
    }
    next();
  };
};

// Optional auth: attaches req.user if a Bearer token is present, otherwise continues
const optionalProtect = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'mahitsetu_super_secret_jwt_key_2026_dev_env'
      );
      if (mongoose.connection.readyState === 1) {
        req.user = await User.findById(decoded.id).select('-password').catch(() => null);
      }
      if (!req.user) {
        const memUser = inMemoryUsers?.find((u) => u._id === decoded.id || u._id === decoded.id?.toString());
        req.user = memUser
          ? {
              _id: memUser._id,
              name: memUser.name,
              email: memUser.email,
              role: memUser.role,
              department: memUser.department,
            }
          : { _id: decoded.id, role: decoded.role || 'citizen' };
      }
    } catch {
      req.user = null;
    }
  }
  next();
};

module.exports = { protect, authorize, optionalProtect };
