const mongoose = require('mongoose');
const Complaint = require('../models/Complaint');
const Project = require('../models/Project');
const Department = require('../models/Department');
const AuditLog = require('../models/AuditLog');
const { dummyComplaints } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

// Helper: Generate unique Grievance Tracking ID
const generateTrackingId = () => {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `MS-${year}-${randomPart}${timestamp}`;
};

// @desc    File a new citizen complaint with evidence photos/documents
// @route   POST /api/complaints
// @access  Public / Citizen
const fileComplaint = async (req, res, next) => {
  try {
    if (req.user && ['official', 'admin', 'auditor'].includes(req.user.role)) {
      return sendResponse(
        res,
        403,
        'Officials and administrators cannot file citizen complaints. Use the Officer Dashboard to receive and resolve complaints.'
      );
    }

    const {
      projectId,
      projectCode,
      projectTitle,
      departmentId,
      departmentCode,
      citizenName,
      citizenEmail,
      citizenPhone,
      isAnonymous,
      category,
      subject,
      description,
      latitude,
      longitude,
      landmark,
      state,
      district,
    } = req.body;

    // Resolve associated project by ObjectId, projectCode, title, or department fallback
    let project = null;
    if (projectId && mongoose.Types.ObjectId.isValid(projectId)) {
      project = await Project.findById(projectId);
    }
    if (!project && (projectCode || projectId)) {
      const codeLookup = String(projectCode || projectId).trim().toUpperCase();
      project = await Project.findOne({ projectCode: codeLookup });
    }
    if (!project && projectTitle) {
      const escaped = String(projectTitle).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      project = await Project.findOne({ title: new RegExp(escaped, 'i') });
    }
    if (!project && (departmentCode || district)) {
      let deptDoc = null;
      if (departmentCode) {
        deptDoc = await Department.findOne({ code: new RegExp(departmentCode, 'i') });
      }
      const fallbackQuery = {};
      if (deptDoc) fallbackQuery.department = deptDoc._id;
      if (district) fallbackQuery['location.district'] = new RegExp(district, 'i');
      project = (await Project.findOne(fallbackQuery)) || (deptDoc ? await Project.findOne({ department: deptDoc._id }) : null);
    }
    if (!project) {
      project = await Project.findOne();
    }
    if (!project) {
      return sendResponse(res, 404, 'Associated public project not found');
    }

    const trackingId = generateTrackingId();

    // Parse uploaded evidence files (Cloudinary or buffer)
    const evidenceFiles = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach((file) => {
        evidenceFiles.push({
          fileUrl: file.path || file.secure_url || (file.buffer ? 'data:image/jpeg;base64,' + file.buffer.toString('base64') : ''),
          fileType: file.mimetype && file.mimetype.includes('pdf') ? 'document' : 'image',
          publicId: file.filename || file.public_id || '',
        });
      });
    }

    const complaint = await Complaint.create({
      trackingId,
      project: project._id,
      department: departmentId || project.department,
      citizen: req.user ? req.user._id : null,
      citizenContact: {
        name: isAnonymous === 'true' || isAnonymous === true ? 'Anonymous Citizen' : citizenName || 'Citizen',
        email: citizenEmail,
        phone: citizenPhone,
        isAnonymous: isAnonymous === 'true' || isAnonymous === true,
      },
      category,
      subject,
      description,
      locationGeo: {
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        landmark,
        state: state || project.location?.state || 'Karnataka',
        district: district || project.location?.district,
      },
      evidence: evidenceFiles,
      status: 'Submitted',
      statusHistory: [
        {
          status: 'Submitted',
          comment: 'Grievance submitted by citizen via MahitiSetu portal.',
          timestamp: new Date(),
        },
      ],
    });

    // Record Audit Log
    await AuditLog.create({
      performedBy: req.user ? req.user._id : null,
      action: 'SUBMIT_COMPLAINT',
      entityType: 'Complaint',
      entityId: complaint._id,
      changes: { trackingId, category, projectId },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(
      res,
      201,
      'Complaint submitted successfully. Please save your Tracking ID to monitor resolution progress.',
      {
        trackingId: complaint.trackingId,
        status: complaint.status,
        submittedAt: complaint.createdAt,
        evidenceCount: evidenceFiles.length,
      }
    );
  } catch (error) {
    next(error);
  }
};

// Helper: Sanitize citizen contact if anonymous
const sanitizeComplaint = (complaint) => {
  const data = complaint.toObject ? complaint.toObject() : { ...complaint };
  if (data.citizenContact?.isAnonymous) {
    delete data.citizenContact.email;
    delete data.citizenContact.phone;
  }
  return data;
};

// @desc    Track complaint status by Tracking ID
// @route   GET /api/complaints/track/:trackingId
// @access  Public
const trackComplaint = async (req, res, next) => {
  try {
    const { trackingId } = req.params;
    const cleanId = trackingId ? decodeURIComponent(trackingId).trim().toUpperCase() : '';

    const complaint = await Complaint.findOne({ trackingId: cleanId })
      .populate('project', 'title projectCode location status sanctionedBudget spentBudget')
      .populate('department', 'name code ministry')
      .populate('assignedOfficer', 'name designation')
      .populate('statusHistory.updatedBy', 'name designation');

    if (!complaint) {
      return sendResponse(
        res,
        404,
        `No complaint record found with tracking ID: ${cleanId}. Please verify your reference number.`
      );
    }

    return sendResponse(res, 200, 'Complaint details retrieved successfully', sanitizeComplaint(complaint));
  } catch (error) {
    next(error);
  }
};

// @desc    Get real complaints where official action has been taken or resolved
// @route   GET /api/complaints/action-taken
// @access  Public
const getActionTakenComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ status: { $in: ['Action Taken', 'Resolved'] } })
      .populate('project', 'title projectCode location status sanctionedBudget spentBudget')
      .populate('department', 'name code ministry')
      .populate('assignedOfficer', 'name designation')
      .populate('statusHistory.updatedBy', 'name designation')
      .sort({ updatedAt: -1 });

    return sendResponse(
      res,
      200,
      'Action-taken complaints retrieved successfully',
      complaints.map(sanitizeComplaint)
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Search complaints by Tracking ID or Project Title / Project Code
// @route   GET /api/complaints/search?q=...
// @access  Public
const searchComplaints = async (req, res, next) => {
  try {
    const rawQuery = (req.query.q || '').trim();
    if (!rawQuery) {
      return sendResponse(res, 200, 'Empty query', []);
    }

    const cleanUpper = rawQuery.toUpperCase();
    const escaped = rawQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');

    const matchingProjects = await Project.find({
      $or: [{ projectCode: regex }, { title: regex }],
    }).select('_id');

    const projectIds = matchingProjects.map((p) => p._id);

    const orFilters = [{ trackingId: cleanUpper }, { trackingId: regex }];
    if (projectIds.length > 0) {
      orFilters.push({ project: { $in: projectIds } });
    }

    const complaints = await Complaint.find({ $or: orFilters })
      .populate('project', 'title projectCode location status sanctionedBudget spentBudget')
      .populate('department', 'name code ministry')
      .populate('assignedOfficer', 'name designation')
      .populate('statusHistory.updatedBy', 'name designation')
      .sort({ createdAt: -1 });

    return sendResponse(
      res,
      200,
      'Matching complaints retrieved successfully',
      complaints.map(sanitizeComplaint)
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints (Official / Admin filtered)
// @route   GET /api/complaints
// @access  Private (Official / Admin)
const getComplaints = async (req, res, next) => {
  try {
    const { status, category, priority, department, projectId, state, district, page = 1, limit = 10 } = req.query;

    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    if (projectId) query.project = projectId;
    if (state && state !== 'All') query['locationGeo.state'] = new RegExp(`^${state}$`, 'i');
    if (district && district !== 'All') query['locationGeo.district'] = new RegExp(district, 'i');

    // Restrict department officers to their own department if not superadmin
    if (req.user && req.user.role === 'official' && req.user.department) {
      query.department = req.user.department;
    } else if (department) {
      query.department = department;
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let total = 0;
    let complaints = [];

    try {
      total = await Complaint.countDocuments(query);
      complaints = await Complaint.find(query)
        .populate('project', 'title projectCode location')
        .populate('department', 'name code')
        .populate('assignedOfficer', 'name designation')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);
    } catch (err) {
      total = 0;
      complaints = [];
    }

    // Fallback to demo complaints if DB is empty or disconnected
    if (complaints.length === 0) {
      let filtered = [...dummyComplaints];
      if (req.user && req.user.role === 'official' && req.user.department) {
        const userDeptId = String(req.user.department._id || req.user.department);
        filtered = filtered.filter((c) => String(c.department?._id || c.department) === userDeptId);
      } else if (department) {
        filtered = filtered.filter((c) => String(c.department?._id || c.department) === String(department));
      }
      if (status) filtered = filtered.filter((c) => c.status === status);
      if (category) filtered = filtered.filter((c) => c.category === category);
      if (state && state !== 'All') filtered = filtered.filter((c) => c.locationGeo?.state?.toLowerCase() === state.toLowerCase());
      if (district && district !== 'All') filtered = filtered.filter((c) => c.locationGeo?.district?.toLowerCase().includes(district.toLowerCase()));
      total = filtered.length;
      complaints = filtered.slice(skip, skip + limitNum);
    }

    return sendResponse(
      res,
      200,
      'Complaints retrieved successfully',
      complaints,
      {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status, assign officer, or file investigation findings
// @route   PUT /api/complaints/:id/status
// @access  Private (Official / Admin)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, comment, assignedOfficer, priority, investigationFindings, actionTaken, reportDocumentUrl } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return sendResponse(res, 404, 'Complaint not found');
    }

    // Department-level RBAC check for officials
    if (req.user && req.user.role === 'official' && req.user.department) {
      const userDeptId = String(req.user.department._id || req.user.department);
      if (String(complaint.department) !== userDeptId) {
        return sendResponse(res, 403, 'Access denied: Officials can only update complaints belonging to their assigned department.');
      }
    }

    if (status) complaint.status = status;
    if (priority) complaint.priority = priority;
    if (assignedOfficer) complaint.assignedOfficer = assignedOfficer;

    if (investigationFindings || actionTaken) {
      complaint.investigationReport = {
        findings: investigationFindings || complaint.investigationReport?.findings,
        actionTaken: actionTaken || complaint.investigationReport?.actionTaken,
        reportDocumentUrl: reportDocumentUrl || complaint.investigationReport?.reportDocumentUrl,
        resolutionDate: status === 'Resolved' ? new Date() : complaint.investigationReport?.resolutionDate,
      };
    }

    // Append to status history
    complaint.statusHistory.push({
      status: status || complaint.status,
      comment: comment || `Status updated to ${status}`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });

    await complaint.save();

    // Record Audit Log
    await AuditLog.create({
      performedBy: req.user._id,
      action: status === 'Resolved' ? 'RESOLVE_COMPLAINT' : 'UPDATE_COMPLAINT_STATUS',
      entityType: 'Complaint',
      entityId: complaint._id,
      changes: { newStatus: status, comment },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 200, 'Complaint updated successfully', complaint);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  fileComplaint,
  trackComplaint,
  getActionTakenComplaints,
  searchComplaints,
  getComplaints,
  updateComplaintStatus,
};

