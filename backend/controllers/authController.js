const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendResponse } = require('../utils/apiResponse');

// In-Memory User Registry for Offline / Demo Mode
// Allows full citizen registration, official login, and role switching without requiring active MongoDB connection
const inMemoryUsers = [
  {
    _id: '6650a12b3c4d5e6f7a8b9c80',
    name: 'Anand Kulkarni (Citizen Social Auditor)',
    email: 'citizen@mahitsetu.gov.in',
    voterId: 'KA/08/042/198234',
    district: 'Belagavi',
    taluk: 'Belagavi Urban',
    constituency: '011 - Belagavi Dakshin',
    password: bcrypt.hashSync('Citizen@123', 10),
    phone: '+91 831 244 5566',
    role: 'citizen',
    designation: 'Registered Voting Citizen (Belagavi)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c81',
    name: 'Er. Basavaraj Patil',
    email: 'officer.belagavi@mahitsetu.gov.in',
    kgid: 'KGID-882941',
    district: 'Belagavi',
    password: bcrypt.hashSync('Officer@123', 10),
    phone: '+91 831 240 5678',
    role: 'official',
    department: '6650a12b3c4d5e6f7a8b9c01',
    designation: 'Executive Engineer (PWD Belagavi Division)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c82',
    name: 'MahitiSetu Super Admin',
    email: 'admin@mahitsetu.gov.in',
    kgid: 'KGID-990011',
    password: bcrypt.hashSync('Admin@123', 10),
    phone: '+91 98800 11223',
    role: 'admin',
    designation: 'State Vigilance & Transparency Directorate',
    isVerified: true,
  },
];

// @desc    Register a new user (Citizen or Official)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, department, designation } = req.body;

    if (!name || !email || !password) {
      return sendResponse(res, 400, 'Please provide Full Name, Email Address, and Password.');
    }

    if (password.length < 6) {
      return sendResponse(res, 400, 'Password must be at least 6 characters in length.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const isDbConnected = mongoose.connection.readyState === 1;

    // 1. If MongoDB is online, persist to database
    if (isDbConnected) {
      try {
        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
          return sendResponse(res, 400, 'A user account with this email address already exists.');
        }

        const assignedRole = role && ['citizen', 'official'].includes(role) ? role : 'citizen';
        const user = await User.create({
          name: name.trim(),
          email: normalizedEmail,
          password,
          phone: phone || '',
          role: assignedRole,
          department: assignedRole === 'official' ? department : null,
          designation: assignedRole === 'official' ? designation : '',
        });

        const token = generateToken(user._id, user.role);

        return sendResponse(
          res,
          201,
          'Citizen registration successful! Welcome to MahitiSetu.',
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
      } catch (dbErr) {
        console.warn('⚠️ [Auth DB Fallback] MongoDB write failed, using local in-memory store:', dbErr.message);
      }
    }

    // 2. Offline / Demo Mode: In-Memory user registration fallback
    const existingMemUser = inMemoryUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (existingMemUser) {
      return sendResponse(res, 400, 'A user account with this email already exists in local registry.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const assignedRole = role && ['citizen', 'official', 'admin'].includes(role) ? role : 'citizen';
    const newId = new mongoose.Types.ObjectId().toString();

    const newMemUser = {
      _id: newId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      role: assignedRole,
      department: assignedRole === 'official' ? department : null,
      designation: designation || (assignedRole === 'citizen' ? 'Citizen Auditor' : ''),
      createdAt: new Date(),
    };

    inMemoryUsers.push(newMemUser);

    const token = generateToken(newMemUser._id, newMemUser.role);

    return sendResponse(
      res,
      201,
      'Citizen registration successful! (Demo Mode Active)',
      {
        user: {
          id: newMemUser._id,
          name: newMemUser.name,
          email: newMemUser.email,
          role: newMemUser.role,
          phone: newMemUser.phone,
          department: newMemUser.department,
          designation: newMemUser.designation,
        },
        token,
        mode: 'in-memory',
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
    const { email, voterId, kgid, password } = req.body;
    const identifier = (email || voterId || kgid || '').toLowerCase().trim();

    if (!identifier || !password) {
      return sendResponse(res, 400, 'Please provide Voter ID / Email / KGID and password.');
    }

    const isDbConnected = mongoose.connection.readyState === 1;

    // 1. Try MongoDB if connected
    if (isDbConnected) {
      try {
        const user = await User.findOne({
          $or: [
            { email: identifier },
            { voterId: identifier },
            { kgid: identifier },
          ],
        }).select('+password').populate('department', 'name code');

        if (user && (await user.matchPassword(password))) {
          const token = generateToken(user._id, user.role);
          return sendResponse(res, 200, 'Login successful', {
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              phone: user.phone,
              voterId: user.voterId,
              district: user.district,
              taluk: user.taluk,
              constituency: user.constituency,
              department: user.department,
              designation: user.designation,
            },
            token,
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ [Auth DB Fallback] MongoDB query failed, checking in-memory store:', dbErr.message);
      }
    }

    // 2. Check In-Memory Store (Default demo credentials + registered in-memory users)
    const memUser = inMemoryUsers.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (u.voterId && u.voterId.toLowerCase() === identifier) ||
        (u.kgid && u.kgid.toLowerCase() === identifier)
    );

    if (memUser) {
      const isMatch = await bcrypt.compare(password, memUser.password);
      if (isMatch) {
        const token = generateToken(memUser._id, memUser.role);
        return sendResponse(res, 200, 'Login successful (Demo Mode)', {
          user: {
            id: memUser._id,
            name: memUser.name,
            email: memUser.email,
            role: memUser.role,
            phone: memUser.phone,
            voterId: memUser.voterId,
            district: memUser.district,
            taluk: memUser.taluk,
            constituency: memUser.constituency,
            department: memUser.department,
            designation: memUser.designation,
          },
          token,
          mode: 'in-memory',
        });
      }
    }

    return sendResponse(res, 401, 'Invalid email or password credentials. Please verify your credentials or try the demo buttons below.');
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const isDbConnected = mongoose.connection.readyState === 1;

    if (isDbConnected) {
      try {
        const user = await User.findById(req.user._id).populate('department', 'name code ministry');
        if (user) {
          return sendResponse(res, 200, 'User profile retrieved', user);
        }
      } catch (dbErr) {}
    }

    const memUser = inMemoryUsers.find((u) => u._id === req.user._id || u._id === req.user.id);
    if (memUser) {
      return sendResponse(res, 200, 'User profile retrieved (Demo Mode)', {
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        phone: memUser.phone,
        department: memUser.department,
        designation: memUser.designation,
      });
    }

    return sendResponse(res, 200, 'User profile retrieved', req.user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  inMemoryUsers,
};
