const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { sendResponse } = require('../utils/apiResponse');

const DEPT_META_BY_ID = {
  '6650a12b3c4d5e6f7a8b9c01': { _id: '6650a12b3c4d5e6f7a8b9c01', key: 'PWD', code: 'KA-PWD', name: 'Public Works Department (PWD)' },
  '6650a12b3c4d5e6f7a8b9c02': { _id: '6650a12b3c4d5e6f7a8b9c02', key: 'HEALTH', code: 'KA-HLTH', name: 'Department of Healthcare & Medical Services' },
  '6650a12b3c4d5e6f7a8b9c03': { _id: '6650a12b3c4d5e6f7a8b9c03', key: 'FAMILY_WELFARE', code: 'KA-FW', name: 'Department of Family Welfare & Child Nutrition' },
  '6650a12b3c4d5e6f7a8b9c04': { _id: '6650a12b3c4d5e6f7a8b9c04', key: 'EDUCATION', code: 'KA-EDU', name: 'Department of School Education & Literacy' },
  '6650a12b3c4d5e6f7a8b9c05': { _id: '6650a12b3c4d5e6f7a8b9c05', key: 'WATER', code: 'KA-WRD', name: 'Water Resources & Irrigation Department (WRD)' },
  '6650a12b3c4d5e6f7a8b9c06': { _id: '6650a12b3c4d5e6f7a8b9c06', key: 'RDPR', code: 'KA-RDPR', name: 'Rural Development & Panchayati Raj (RDPR)' },
  '6650a12b3c4d5e6f7a8b9c07': { _id: '6650a12b3c4d5e6f7a8b9c07', key: 'AGRICULTURE', code: 'KA-AGRI', name: 'Department of Agriculture & Farmers Welfare' },
};

const resolveDeptKey = (department) => {
  if (!department) return '';
  const idStr = String(department._id || department);
  if (DEPT_META_BY_ID[idStr]) return DEPT_META_BY_ID[idStr].key;

  const text = `${department.code || ''} ${department.name || ''} ${idStr}`.toUpperCase();
  if (text.includes('PWD') || text.includes('PUBLIC WORKS')) return 'PWD';
  if (text.includes('RDPR') || text.includes('RURAL') || text.includes('PANCHAYAT')) return 'RDPR';
  if (text.includes('KA-FW') || text.includes('FAMILY WELFARE')) return 'FAMILY_WELFARE';
  if (text.includes('HLTH') || text.includes('HEALTH')) return 'HEALTH';
  if (text.includes('EDU') || text.includes('SCHOOL')) return 'EDUCATION';
  if (text.includes('WRD') || text.includes('WATER') || text.includes('IRRIGATION')) return 'WATER';
  if (text.includes('AGRI') || text.includes('AGRICULTURE')) return 'AGRICULTURE';
  return '';
};

// In-Memory User Registry for Offline Fallback (synced with all 7 departments, 2 officials each)
const inMemoryUsers = [
  {
    _id: '6650a12b3c4d5e6f7a8b9c80',
    name: 'Anand Kulkarni (Citizen Social Auditor)',
    email: 'anand@gmail.com',
    voterId: 'AND1982341',
    district: 'Belagavi',
    taluk: 'Belagavi Urban',
    constituency: '011 - Belagavi Dakshin',
    password: bcrypt.hashSync('Citizen@123', 10),
    phone: '+91 831 244 5566',
    role: 'citizen',
    designation: 'Registered Voting Citizen (Belagavi)',
    isVerified: true,
  },
  // PWD (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c81',
    name: 'Er. Vasu',
    email: 'vasuofficial@mahitisetu.in',
    kgid: 'KGID-PWD-101',
    district: 'Belagavi',
    password: bcrypt.hashSync('vasu123', 10),
    phone: '+91 831 240 5678',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c01'],
    designation: 'Executive Engineer (PWD Belagavi Division)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c91',
    name: 'Er. Ramesh Gowda',
    email: 'pwd.officer2@mahitisetu.in',
    kgid: 'KGID-PWD-102',
    district: 'Belagavi',
    password: bcrypt.hashSync('pwd2026', 10),
    phone: '+91 80 2222 1002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c01'],
    designation: 'Superintending Engineer (PWD State Highways)',
    isVerified: true,
  },
  // RDPR (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c92',
    name: 'Sri Raghavendra Joshi',
    email: 'rdpr.officer1@mahitisetu.in',
    kgid: 'KGID-RDPR-201',
    district: 'Belagavi',
    password: bcrypt.hashSync('rdpr123', 10),
    phone: '+91 831 240 3344',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c06'],
    designation: 'Chief Executive Officer (RDPR Zilla Panchayat)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c93',
    name: 'Smt. Kavita Nayak',
    email: 'rdpr.officer2@mahitisetu.in',
    kgid: 'KGID-RDPR-202',
    district: 'Belagavi',
    password: bcrypt.hashSync('rdpr2026', 10),
    phone: '+91 80 2222 2002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c06'],
    designation: 'Project Director (RDPR Gram Panchayat Works)',
    isVerified: true,
  },
  // Health (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c94',
    name: 'Dr. Ramesh B.',
    email: 'health.officer1@mahitisetu.in',
    kgid: 'KGID-HLTH-301',
    district: 'Belagavi',
    password: bcrypt.hashSync('health123', 10),
    phone: '+91 831 240 9900',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c02'],
    designation: 'Director of Medical Services (Health & Hospitals)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c95',
    name: 'Dr. Priya Deshpande',
    email: 'health.officer2@mahitisetu.in',
    kgid: 'KGID-HLTH-302',
    district: 'Belagavi',
    password: bcrypt.hashSync('health2026', 10),
    phone: '+91 80 2222 3002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c02'],
    designation: 'District Health & Hospital Infrastructure Officer',
    isVerified: true,
  },
  // Family Welfare (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c96',
    name: 'Dr. Savitri Kulkarni',
    email: 'fw.officer1@mahitisetu.in',
    kgid: 'KGID-EDU-401',
    district: 'Belagavi',
    password: bcrypt.hashSync('fw1234', 10),
    phone: '+91 831 248 7722',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c03'],
    designation: 'Joint Director (Family Welfare & Maternal Care)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c97',
    name: 'Dr. Mahesh Hegde',
    email: 'fw.officer2@mahitisetu.in',
    kgid: 'KGID-EDU-402',
    district: 'Belagavi',
    password: bcrypt.hashSync('fw2026', 10),
    phone: '+91 80 2222 4002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c03'],
    designation: 'State Nodal Officer (PHC & Child Nutrition)',
    isVerified: true,
  },
  // School Education (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c98',
    name: 'Prof. Ananth Murthy',
    email: 'edu.officer1@mahitisetu.in',
    kgid: 'KGID-WSS-501',
    district: 'Belagavi',
    password: bcrypt.hashSync('edu123', 10),
    phone: '+91 831 242 8833',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c04'],
    designation: 'Deputy Director of Public Instruction (DDPI)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c99',
    name: 'Smt. Sunita Biradar',
    email: 'edu.officer2@mahitisetu.in',
    kgid: 'KGID-WSS-502',
    district: 'Belagavi',
    password: bcrypt.hashSync('edu2026', 10),
    phone: '+91 80 2222 5002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c04'],
    designation: 'Nodal Officer (School Infrastructure & STEM Labs)',
    isVerified: true,
  },
  // Water Resources (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c9a',
    name: 'Er. Shivanand Hugar',
    email: 'water.officer1@mahitisetu.in',
    kgid: 'KGID-ENG-601',
    district: 'Belagavi',
    password: bcrypt.hashSync('water123', 10),
    phone: '+91 831 242 1144',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c05'],
    designation: 'Superintending Engineer (Water Resources & Irrigation)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c9b',
    name: 'Er. Prakash Shetty',
    email: 'water.officer2@mahitisetu.in',
    kgid: 'KGID-ENG-602',
    district: 'Belagavi',
    password: bcrypt.hashSync('water2026', 10),
    phone: '+91 80 2222 6002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c05'],
    designation: 'Executive Engineer (Jal Jeevan & Canal Works)',
    isVerified: true,
  },
  // Agriculture (2 officials)
  {
    _id: '6650a12b3c4d5e6f7a8b9c9c',
    name: 'Sri Siddharth Chavan',
    email: 'agri.officer1@mahitisetu.in',
    kgid: 'KGID-URB-701',
    district: 'Belagavi',
    password: bcrypt.hashSync('agri123', 10),
    phone: '+91 831 245 7788',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c07'],
    designation: 'Joint Director of Agriculture (JDA)',
    isVerified: true,
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c9d',
    name: 'Smt. Deepa Hiremath',
    email: 'agri.officer2@mahitisetu.in',
    kgid: 'KGID-URB-702',
    district: 'Belagavi',
    password: bcrypt.hashSync('agri2026', 10),
    phone: '+91 80 2222 7002',
    role: 'official',
    department: DEPT_META_BY_ID['6650a12b3c4d5e6f7a8b9c07'],
    designation: 'Deputy Director (Watershed & Cold Storage Works)',
    isVerified: true,
  },
  // Admin
  {
    _id: '6650a12b3c4d5e6f7a8b9c82',
    name: 'MahitiSetu Super Admin',
    email: 'admin@mahitsetu.gov.in',
    kgid: 'KGID-AUD-901',
    password: bcrypt.hashSync('admin123', 10),
    phone: '+91 98800 11223',
    role: 'admin',
    designation: 'State Vigilance & Transparency Directorate',
    isVerified: true,
  },
];

// @desc    Register a new citizen account
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, voterId, district, taluk, role, department, designation } = req.body;

    if (!name || !email || !password) {
      return sendResponse(res, 400, 'Please provide Full Name, Email Address, and Password.');
    }

    if (password.length < 6) {
      return sendResponse(res, 400, 'Password must be at least 6 characters in length.');
    }

    const assignedRole = role && ['citizen', 'official'].includes(role) ? role : 'citizen';
    const cleanVoterId = voterId ? voterId.trim().toUpperCase() : '';

    if (assignedRole === 'citizen' && !/^[A-Z]{3}[0-9]{7}$/.test(cleanVoterId)) {
      return sendResponse(
        res,
        400,
        'Voter ID (EPIC Number) must consist of 3 letters followed by 7 digits (e.g. KRN1982341).'
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const isDbConnected = mongoose.connection.readyState === 1;

    // 1. If MongoDB is online, persist to database
    if (isDbConnected) {
      try {
        const dupConditions = [{ email: normalizedEmail }];
        if (cleanVoterId) {
          dupConditions.push({ voterId: cleanVoterId });
        }
        const userExists = await User.findOne({ $or: dupConditions });
        if (userExists) {
          const msg =
            userExists.email === normalizedEmail
              ? 'A user account with this email address already exists.'
              : 'A citizen account with this Voter ID (EPIC Number) is already registered.';
          return sendResponse(res, 400, msg);
        }

        const user = await User.create({
          name: name.trim(),
          email: normalizedEmail,
          password,
          phone: phone || '',
          voterId: cleanVoterId,
          district: district || 'Belagavi',
          taluk: taluk || 'Belagavi Urban',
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
              voterId: user.voterId,
              district: user.district,
              taluk: user.taluk,
              department: user.department,
            },
            token,
          }
        );
      } catch (dbErr) {
        console.warn('⚠️ [Auth DB Fallback] MongoDB write failed, using local in-memory store:', dbErr.message);
      }
    }

    // 2. Offline In-Memory user registration fallback
    const existingMemUser = inMemoryUsers.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail ||
        (cleanVoterId && u.voterId && u.voterId.toUpperCase() === cleanVoterId)
    );
    if (existingMemUser) {
      return sendResponse(res, 400, 'A user account with this Email or Voter ID already exists.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const fallbackRole = role && ['citizen', 'official', 'admin'].includes(role) ? role : 'citizen';
    const newId = new mongoose.Types.ObjectId().toString();

    const newMemUser = {
      _id: newId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || '',
      voterId: cleanVoterId,
      district: district || 'Belagavi',
      taluk: taluk || 'Belagavi Urban',
      role: fallbackRole,
      department: fallbackRole === 'official' ? department : null,
      designation: designation || (fallbackRole === 'citizen' ? 'Citizen Auditor' : ''),
      createdAt: new Date(),
    };

    inMemoryUsers.push(newMemUser);

    const token = generateToken(newMemUser._id, newMemUser.role);

    return sendResponse(
      res,
      201,
      'Citizen registration successful!',
      {
        user: {
          id: newMemUser._id,
          name: newMemUser.name,
          email: newMemUser.email,
          role: newMemUser.role,
          phone: newMemUser.phone,
          voterId: newMemUser.voterId,
          district: newMemUser.district,
          taluk: newMemUser.taluk,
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

// @desc    Authenticate registered Citizen (Voter ID/EPIC only) or Official (KGID + PIN + Dept check)
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { loginType, voterId, kgid, email, departmentId, password } = req.body;

    if (!password) {
      return sendResponse(res, 400, 'Password / Security PIN is required.');
    }

    // Determine strict login mode
    const mode = loginType === 'official' || (!voterId && kgid) ? 'official' : 'citizen';
    const isDbConnected = mongoose.connection.readyState === 1;

    // -------------------------------------------------------------------------
    // MODE 1: STRICT REGISTERED CITIZEN LOGIN (Voter ID / EPIC Number ONLY)
    // -------------------------------------------------------------------------
    if (mode === 'citizen') {
      const cleanVoterId = String(voterId || '').trim().toUpperCase();
      if (!cleanVoterId || cleanVoterId.includes('@') || !/^[A-Z]{3}[0-9]{7}$/.test(cleanVoterId)) {
        return sendResponse(
          res,
          400,
          'Citizens must sign in using their registered Voter ID / EPIC Number (3 letters + 7 digits, e.g. KRN1982341). Email sign-in is not allowed.'
        );
      }

      const escaped = cleanVoterId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const ciRegex = new RegExp(`^${escaped}$`, 'i');

      if (isDbConnected) {
        try {
          const user = await User.findOne({ voterId: ciRegex }).select('+password');
          if (user) {
            if (user.role !== 'citizen') {
              return sendResponse(res, 403, 'Only registered citizens are authorized to sign in on Voter Login.');
            }
            if (await user.matchPassword(password)) {
              const token = generateToken(user._id, user.role);
              return sendResponse(res, 200, 'Citizen login successful', {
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
                  designation: user.designation,
                },
                token,
              });
            }
            return sendResponse(res, 401, 'Invalid Security Password for this Voter ID.');
          }
        } catch (dbErr) {
          console.warn('⚠️ [Auth DB Fallback] MongoDB query failed:', dbErr.message);
        }
      }

      const memUser = inMemoryUsers.find(
        (u) => u.voterId && u.voterId.toUpperCase() === cleanVoterId
      );
      if (memUser) {
        if (memUser.role !== 'citizen') {
          return sendResponse(res, 403, 'Only registered citizens are authorized to sign in on Voter Login.');
        }
        if (await bcrypt.compare(password, memUser.password)) {
          const token = generateToken(memUser._id, memUser.role);
          return sendResponse(res, 200, 'Citizen login successful', {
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
              designation: memUser.designation,
            },
            token,
          });
        }
      }

      return sendResponse(
        res,
        401,
        'Voter ID not found among registered citizens or invalid password. Please register first via Create Citizen Account.'
      );
    }

    // -------------------------------------------------------------------------
    // MODE 2: STRICT OFFICIAL LOGIN (KGID + Security PIN + Assigned Dept)
    // -------------------------------------------------------------------------
    const cleanKgid = String(kgid || '').trim().toUpperCase();
    if (!cleanKgid || cleanKgid.includes('@') || (email && !kgid)) {
      return sendResponse(
        res,
        400,
        'Government officials must sign in using their KGID Number and Security PIN only (email login is not permitted).'
      );
    }

    const escapedKgid = cleanKgid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const kgidRegex = new RegExp(`^${escapedKgid}$`, 'i');

    const verifyOfficialAndDept = (foundUser) => {
      if (!['official', 'admin', 'auditor'].includes(foundUser.role)) {
        return { error: { status: 403, message: 'This KGID is not authorized for Official portal access.' } };
      }
      const userDeptKey = resolveDeptKey(foundUser.department);
      if (foundUser.role === 'official') {
        if (!userDeptKey) {
          return {
            error: {
              status: 403,
              message: `No department is assigned to KGID ${foundUser.kgid}. Contact administrator.`,
            },
          };
        }
        if (departmentId && departmentId !== userDeptKey) {
          return {
            error: {
              status: 403,
              message: `Access Denied: ${foundUser.kgid} is authorized only for ${foundUser.department?.name || userDeptKey}, not the selected department.`,
            },
          };
        }
      }
      return { userDeptKey };
    };

    if (isDbConnected) {
      try {
        const user = await User.findOne({ kgid: kgidRegex })
          .select('+password')
          .populate('department', 'name code');

        if (user) {
          if (!(await user.matchPassword(password))) {
            return sendResponse(res, 401, 'Invalid KGID Number or Security PIN.');
          }

          const check = verifyOfficialAndDept(user);
          if (check.error) {
            return sendResponse(res, check.error.status, check.error.message);
          }

          const token = generateToken(user._id, user.role);
          return sendResponse(res, 200, 'Official login successful', {
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              phone: user.phone,
              kgid: user.kgid,
              district: user.district,
              taluk: user.taluk,
              department: user.department,
              departmentId: check.userDeptKey,
              designation: user.designation,
            },
            token,
          });
        }
      } catch (dbErr) {
        console.warn('⚠️ [Auth DB Fallback] MongoDB query failed:', dbErr.message);
      }
    }

    const memOfficial = inMemoryUsers.find(
      (u) => u.kgid && u.kgid.toUpperCase() === cleanKgid
    );
    if (memOfficial) {
      if (!(await bcrypt.compare(password, memOfficial.password))) {
        return sendResponse(res, 401, 'Invalid KGID Number or Security PIN.');
      }

      const check = verifyOfficialAndDept(memOfficial);
      if (check.error) {
        return sendResponse(res, check.error.status, check.error.message);
      }

      const token = generateToken(memOfficial._id, memOfficial.role);
      return sendResponse(res, 200, 'Official login successful', {
        user: {
          id: memOfficial._id,
          name: memOfficial.name,
          email: memOfficial.email,
          role: memOfficial.role,
          phone: memOfficial.phone,
          kgid: memOfficial.kgid,
          district: memOfficial.district,
          taluk: memOfficial.taluk,
          department: memOfficial.department,
          departmentId: check.userDeptKey,
          designation: memOfficial.designation,
        },
        token,
      });
    }

    return sendResponse(res, 401, 'Invalid KGID Number or Security PIN.');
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
      return sendResponse(res, 200, 'User profile retrieved', {
        _id: memUser._id,
        name: memUser.name,
        email: memUser.email,
        role: memUser.role,
        phone: memUser.phone,
        voterId: memUser.voterId,
        kgid: memUser.kgid,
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
