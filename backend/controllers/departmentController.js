const Department = require('../models/Department');
const Project = require('../models/Project');
const Complaint = require('../models/Complaint');
const { dummyDepartments, dummyProjects, dummyComplaints } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

const CODE_TO_CATEGORY = {
  'KA-PWD': 'Infrastructure & PWD',
  'KA-HLTH': 'Healthcare',
  'KA-FW': 'Family Welfare',
  'KA-EDU': 'Education',
  'KA-WRD': 'Water Resources',
  'KA-RDPR': 'Rural Development',
  'KA-AGRI': 'Agriculture',
};

// @desc    Get all government departments with real budget, project, and complaint counts
// @route   GET /api/departments
// @access  Public
const getDepartments = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    let departments = [];
    let isFromDb = false;

    try {
      const query = { isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } },
          { ministry: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
        ];
      }

      const dbDepts = await Department.find(query).sort({ annualBudget: -1 }).lean();
      if (dbDepts.length > 0) {
        isFromDb = true;
        departments = await Promise.all(
          dbDepts.map(async (dept) => {
            const [projectCount, totalComplaints, resolvedComplaints] = await Promise.all([
              Project.countDocuments({ department: dept._id }),
              Complaint.countDocuments({ department: dept._id }),
              Complaint.countDocuments({
                department: dept._id,
                status: { $in: ['Resolved', 'Action Taken'] },
              }),
            ]);

            return {
              ...dept,
              category: dept.category || CODE_TO_CATEGORY[dept.code] || 'Line Department',
              activeProjectsCount: projectCount,
              totalComplaintsCount: totalComplaints,
              resolvedComplaintsCount: resolvedComplaints,
            };
          })
        );
      }
    } catch (dbErr) {
      departments = [];
      isFromDb = false;
    }

    // Fallback to dummy dataset if DB is empty or disconnected (computed from actual dummy arrays)
    if (!isFromDb && departments.length === 0) {
      let filtered = [...dummyDepartments];

      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (d) =>
            d.name.toLowerCase().includes(s) ||
            d.code.toLowerCase().includes(s) ||
            d.ministry.toLowerCase().includes(s) ||
            (d.category && d.category.toLowerCase().includes(s)) ||
            (d.description && d.description.toLowerCase().includes(s))
        );
      }

      if (category && category !== 'All') {
        filtered = filtered.filter(
          (d) => d.category && d.category.toLowerCase() === category.toLowerCase()
        );
      }

      departments = filtered.map((d) => {
        const activeProjectsCount = dummyProjects.filter(
          (p) => p.department?._id === d._id || p.department?.code === d.code
        ).length;
        const deptComps = dummyComplaints.filter(
          (c) => c.department?._id === d._id || c.department?.code === d.code
        );
        const resolvedComplaintsCount = deptComps.filter(
          (c) => c.status === 'Resolved' || c.status === 'Action Taken'
        ).length;
        return {
          ...d,
          activeProjectsCount,
          totalComplaintsCount: deptComps.length,
          resolvedComplaintsCount,
        };
      });
    }

    if (isFromDb && category && category !== 'All') {
      departments = departments.filter(
        (d) => d.category && d.category.toLowerCase() === category.toLowerCase()
      );
    }

    return sendResponse(
      res,
      200,
      'Departments retrieved successfully',
      departments,
      { total: departments.length }
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get single department detail with associated public projects
// @route   GET /api/departments/:id
// @access  Public
const getDepartmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let department = null;
    let projects = [];

    try {
      department = await Department.findOne({
        $or: [{ _id: id }, { code: id.toUpperCase() }],
      });

      if (department) {
        projects = await Project.find({ department: department._id })
          .select('title projectCode location status overallProgress sanctionedBudget spentBudget')
          .sort({ createdAt: -1 });
      }
    } catch (dbErr) {
      department = null;
    }

    // Fallback if not found in DB
    if (!department) {
      department = dummyDepartments.find(
        (d) => d._id === id || d.code.toUpperCase() === id.toUpperCase()
      );

      if (department) {
        projects = dummyProjects.filter(
          (p) =>
            p.department?._id === department._id ||
            p.department?.code === department.code
        );
      }
    }

    if (!department) {
      return sendResponse(res, 404, `Department record not found for query: ${id}`);
    }

    return sendResponse(res, 200, 'Department details retrieved', {
      department,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDepartments,
  getDepartmentById,
};

