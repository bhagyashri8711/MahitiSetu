const Department = require('../models/Department');
const Project = require('../models/Project');
const { dummyDepartments, dummyProjects } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get all government departments with budget statistics and active project count
// @route   GET /api/departments
// @access  Public
const getDepartments = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    let departments = [];

    try {
      const query = { isActive: true };
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } },
          { ministry: { $regex: search, $options: 'i' } },
        ];
      }

      departments = await Department.find(query).sort({ annualBudget: -1 });
    } catch (dbErr) {
      departments = [];
    }

    // Fallback to rich dummy dataset if DB is empty or disconnected
    if (departments.length === 0) {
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

      departments = filtered;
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

