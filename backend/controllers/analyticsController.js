const Project = require('../models/Project');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get comprehensive transparency dashboard statistics
// @route   GET /api/analytics/transparency
// @access  Public
const getTransparencyOverview = async (req, res, next) => {
  try {
    // 1. Project Financial Aggregations
    const projectFinancials = await Project.aggregate([
      {
        $group: {
          _id: null,
          totalProjects: { $sum: 1 },
          totalSanctionedBudget: { $sum: '$sanctionedBudget' },
          totalSpentBudget: { $sum: '$spentBudget' },
          avgProgress: { $avg: '$overallProgress' },
        },
      },
    ]);

    const financialSummary = projectFinancials[0] || {
      totalProjects: 0,
      totalSanctionedBudget: 0,
      totalSpentBudget: 0,
      avgProgress: 0,
    };

    // 2. Projects Grouped by Status
    const projectsByStatus = await Project.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalBudget: { $sum: '$sanctionedBudget' },
        },
      },
    ]);

    // 3. Citizen Complaints Statistics
    const complaintStats = await Complaint.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const totalComplaints = complaintStats.reduce((acc, curr) => acc + curr.count, 0);
    const resolvedComplaints = complaintStats.find((s) => s._id === 'Resolved')?.count || 0;
    const pendingComplaints = totalComplaints - resolvedComplaints;
    const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 100;

    // 4. Department-wise Performance
    const departmentStats = await Department.find({ isActive: true })
      .select('name code annualBudget budgetSpent')
      .lean();

    // 5. District-wise Project Count
    const districtStats = await Project.aggregate([
      {
        $group: {
          _id: '$location.district',
          projectCount: { $sum: 1 },
          sanctionedFunds: { $sum: '$sanctionedBudget' },
        },
      },
      { $sort: { projectCount: -1 } },
      { $limit: 10 },
    ]);

    return sendResponse(res, 200, 'Transparency analytics retrieved successfully', {
      financials: {
        totalSanctionedBudget: financialSummary.totalSanctionedBudget,
        totalSpentBudget: financialSummary.totalSpentBudget,
        utilizationRate:
          financialSummary.totalSanctionedBudget > 0
            ? ((financialSummary.totalSpentBudget / financialSummary.totalSanctionedBudget) * 100).toFixed(1)
            : 0,
        totalProjects: financialSummary.totalProjects,
        avgProgress: Math.round(financialSummary.avgProgress || 0),
      },
      statusBreakdown: projectsByStatus,
      complaints: {
        total: totalComplaints,
        resolved: resolvedComplaints,
        pending: pendingComplaints,
        resolutionRate: `${resolutionRate}%`,
        statusBreakdown: complaintStats,
      },
      departments: departmentStats,
      districts: districtStats,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransparencyOverview,
};

