const FundAllocation = require('../models/FundAllocation');
const Project = require('../models/Project');
const Department = require('../models/Department');
const AuditLog = require('../models/AuditLog');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get all fund allocations & expenditures with filters
// @route   GET /api/funds
// @access  Public
const getFundAllocations = async (req, res, next) => {
  try {
    const { projectId, departmentId, financialYear } = req.query;
    const query = {};

    if (projectId) query.project = projectId;
    if (departmentId) query.department = departmentId;
    if (financialYear) query.financialYear = financialYear;

    const funds = await FundAllocation.find(query)
      .populate('project', 'title projectCode sanctionedBudget spentBudget')
      .populate('department', 'name code ministry')
      .sort({ releaseDate: -1 });

    return sendResponse(res, 200, 'Fund allocations retrieved successfully', funds);
  } catch (error) {
    next(error);
  }
};

// @desc    Disburse/Record new fund installment release
// @route   POST /api/funds/disburse
// @access  Private (Admin / Auditor / Official)
const disburseFund = async (req, res, next) => {
  try {
    const {
      projectId,
      departmentId,
      financialYear,
      installmentNumber,
      sanctionedAmount,
      releasedAmount,
      referenceOrderNo,
      remarks,
    } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
      return sendResponse(res, 404, 'Project not found');
    }

    // Record the fund release
    const allocation = await FundAllocation.create({
      project: projectId,
      department: departmentId || project.department,
      financialYear: financialYear || '2025-2026',
      installmentNumber: installmentNumber || 1,
      sanctionedAmount: parseFloat(sanctionedAmount) || project.sanctionedBudget,
      releasedAmount: parseFloat(releasedAmount),
      referenceOrderNo,
      remarks,
      recordedBy: req.user._id,
    });

    // Update project spent / allocated budget
    project.spentBudget = (project.spentBudget || 0) + parseFloat(releasedAmount);
    await project.save();

    // Update department budget spent
    await Department.findByIdAndUpdate(project.department, {
      $inc: { budgetSpent: parseFloat(releasedAmount) },
    });

    // Create Audit Log
    await AuditLog.create({
      performedBy: req.user._id,
      action: 'DISBURSE_FUND',
      entityType: 'FundAllocation',
      entityId: allocation._id,
      changes: { releasedAmount, referenceOrderNo, projectId },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });

    return sendResponse(res, 201, 'Fund installment recorded successfully', allocation);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFundAllocations,
  disburseFund,
};

