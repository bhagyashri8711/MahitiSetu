const Project = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const { dummyProjects } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get all public projects with filters, search, and pagination
// @route   GET /api/projects
// @access  Public
const getProjects = async (req, res, next) => {
  try {
    const {
      search,
      department,
      state,
      district,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = {};

    // Filter by department
    if (department) {
      query.department = department;
    }

    // Filter by state
    if (state && state !== 'All') {
      query['location.state'] = new RegExp(`^${state}$`, 'i');
    }

    // Filter by district
    if (district && district !== 'All') {
      query['location.district'] = new RegExp(district, 'i');
    }

    // Filter by project status
    if (status && status !== 'All') {
      query.status = status;
    }

    // Full-text search on title, description, or project code
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { projectCode: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.state': { $regex: search, $options: 'i' } },
        { 'location.district': { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    let total = 0;
    let projects = [];

    try {
      total = await Project.countDocuments(query);
      projects = await Project.find(query)
        .populate('department', 'name code ministry')
        .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
        .skip(skip)
        .limit(limitNum);
    } catch (dbErr) {
      // MongoDB offline / fallback to dummy data
      total = 0;
      projects = [];
    }

    // If database is empty or offline, provide realistic demo projects
    if (projects.length === 0) {
      let filtered = [...dummyProjects];
      if (department && department !== 'All') {
        const dLower = department.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.department?._id === department ||
            p.department?.code?.toLowerCase() === dLower ||
            p.department?.name?.toLowerCase().includes(dLower) ||
            (p.department?.category && p.department.category.toLowerCase() === dLower)
        );
      }
      if (state && state !== 'All') {
        filtered = filtered.filter((p) => p.location?.state?.toLowerCase() === state.toLowerCase());
      }
      if (district && district !== 'All') {
        filtered = filtered.filter((p) => p.location?.district?.toLowerCase().includes(district.toLowerCase()));
      }
      if (status && status !== 'All') {
        filtered = filtered.filter((p) => p.status.toLowerCase() === status.toLowerCase());
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.title.toLowerCase().includes(s) ||
            p.projectCode.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            p.location?.state?.toLowerCase().includes(s) ||
            p.location?.district?.toLowerCase().includes(s)
        );
      }
      total = filtered.length;
      projects = filtered.slice(skip, skip + limitNum);
    }

    return sendResponse(
      res,
      200,
      'Projects retrieved successfully',
      projects,
      {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project details by ID or Project Code
// @route   GET /api/projects/:id
// @access  Public
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if ID is MongoDB ObjectId or Project Code
    const isObjectId = id.match(/^[0-9a-fA-F]{24}$/);
    const query = isObjectId ? { _id: id } : { projectCode: id.toUpperCase() };

    let project = null;
    try {
      project = await Project.findOne(query)
        .populate('department', 'name code ministry annualBudget headOfficer')
        .populate('photoUpdates.uploadedBy', 'name designation');
    } catch (dbErr) {
      project = null;
    }

    // Fallback to dummy projects if not in DB
    if (!project) {
      project = dummyProjects.find(
        (p) => p._id === id || p.projectCode.toUpperCase() === id.toUpperCase()
      );
    }

    if (!project) {
      return sendResponse(res, 404, 'Project not found with the provided identifier');
    }

    return sendResponse(res, 200, 'Project details retrieved successfully', project);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new development project
// @route   POST /api/projects
// @access  Private (Official / Admin)
const createProject = async (req, res, next) => {
  try {
    const projectData = { ...req.body };

    // Department-level RBAC: officials can only create works inside their assigned department
    if (req.user && req.user.role === 'official' && req.user.department) {
      const userDeptId = String(req.user.department._id || req.user.department);
      if (projectData.department && String(projectData.department) !== userDeptId) {
        return sendResponse(res, 403, 'Access denied: Officials can only create projects under their assigned department.');
      }
      projectData.department = userDeptId;
    }

    // Auto-generate Project Code if not supplied
    if (!projectData.projectCode) {
      const count = await Project.countDocuments();
      projectData.projectCode = `MS-PRJ-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    }

    const project = await Project.create(projectData);

    // Create Audit Log for administrative accountability
    await AuditLog.create({
      performedBy: req.user._id,
      action: 'CREATE_PROJECT',
      entityType: 'Project',
      entityId: project._id,
      changes: { projectCode: project.projectCode, title: project.title, sanctionedBudget: project.sanctionedBudget },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 201, 'Project created successfully', project);
  } catch (error) {
    next(error);
  }
};

// @desc    Update project details / milestone / budget
// @route   PUT /api/projects/:id
// @access  Private (Official / Admin)
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return sendResponse(res, 404, 'Project not found');
    }

    if (req.user && req.user.role === 'official' && req.user.department) {
      const userDeptId = String(req.user.department._id || req.user.department);
      if (String(project.department) !== userDeptId) {
        return sendResponse(res, 403, 'Access denied: Officials can only update projects belonging to their assigned department.');
      }
    }

    const originalData = { ...project.toObject() };
    const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Record Audit Log
    await AuditLog.create({
      performedBy: req.user._id,
      action: 'UPDATE_PROJECT_BUDGET',
      entityType: 'Project',
      entityId: project._id,
      changes: { before: originalData.spentBudget, after: updatedProject.spentBudget },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 200, 'Project updated successfully', updatedProject);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload site photos / progress inspection photos (Cloudinary)
// @route   POST /api/projects/:id/photos
// @access  Private (Official / Admin)
const uploadProjectPhotos = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return sendResponse(res, 404, 'Project not found');
    }

    if (req.user && req.user.role === 'official' && req.user.department) {
      const userDeptId = String(req.user.department._id || req.user.department);
      if (String(project.department) !== userDeptId) {
        return sendResponse(res, 403, 'Access denied: Officials can only upload photos for their assigned department.');
      }
    }

    if (!req.files || req.files.length === 0) {
      return sendResponse(res, 400, 'No photos uploaded');
    }

    const newPhotos = req.files.map((file) => ({
      caption: req.body.caption || 'Site Inspection Progress Update',
      imageUrl: file.path || file.secure_url || (file.buffer ? 'data:image/jpeg;base64,' + file.buffer.toString('base64') : ''),
      publicId: file.filename || file.public_id || '',
      takenAt: req.body.takenAt || new Date(),
      uploadedBy: req.user._id,
      stage: req.body.stage || project.status,
    }));

    project.photoUpdates.push(...newPhotos);
    await project.save();

    await AuditLog.create({
      performedBy: req.user._id,
      action: 'UPLOAD_SITE_PHOTO',
      entityType: 'Project',
      entityId: project._id,
      changes: { addedCount: newPhotos.length },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 200, 'Project site photos uploaded successfully', project.photoUpdates);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload official sanction order or tender documents (Cloudinary)
// @route   POST /api/projects/:id/documents
// @access  Private (Official / Admin)
const uploadProjectDocuments = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return sendResponse(res, 404, 'Project not found');
    }

    if (req.user && req.user.role === 'official' && req.user.department) {
      const userDeptId = String(req.user.department._id || req.user.department);
      if (String(project.department) !== userDeptId) {
        return sendResponse(res, 403, 'Access denied: Officials can only upload documents for their assigned department.');
      }
    }

    if (!req.files || req.files.length === 0) {
      return sendResponse(res, 400, 'No document files provided');
    }

    const newDocs = req.files.map((file) => ({
      title: req.body.title || file.originalname,
      documentType: req.body.documentType || 'Sanction Order',
      fileUrl: file.path || file.secure_url || '',
      publicId: file.filename || file.public_id || '',
    }));

    project.documents.push(...newDocs);
    await project.save();

    await AuditLog.create({
      performedBy: req.user._id,
      action: 'UPLOAD_PROJECT_DOCUMENT',
      entityType: 'Project',
      entityId: project._id,
      changes: { addedCount: newDocs.length, titles: newDocs.map((d) => d.title) },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 200, 'Sanction / tender documents uploaded successfully', project.documents);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  uploadProjectPhotos,
  uploadProjectDocuments,
};

