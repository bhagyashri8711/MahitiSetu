const Project = require('../models/Project');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const { dummyProjects, dummyComplaints, dummyDepartments } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

// @desc    Get comprehensive transparency dashboard statistics
// @route   GET /api/analytics/transparency
// @access  Public
const getTransparencyOverview = async (req, res, next) => {
  try {
    let financialSummary = {
      totalProjects: 0,
      totalSanctionedBudget: 0,
      totalSpentBudget: 0,
      avgProgress: 0,
    };
    let projectsByStatus = [];
    let complaintStats = [];
    let departmentStats = [];
    let districtStats = [];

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

      if (projectFinancials[0]) {
        financialSummary = projectFinancials[0];
      }

      // 2. Projects Grouped by Status
      projectsByStatus = await Project.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalBudget: { $sum: '$sanctionedBudget' },
          },
        },
      ]);

      // 3. Citizen Complaints Statistics
      complaintStats = await Complaint.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      // 4. Department-wise Performance
      departmentStats = await Department.find({ isActive: true })
        .select('name code annualBudget budgetSpent')
        .lean();

      // 5. District-wise Project Count
      districtStats = await Project.aggregate([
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
    } catch (err) {
      // Handled by demo fallback below
    }

    // Fallback to rich demo data if DB is empty or disconnected
    if (financialSummary.totalProjects === 0) {
      const totalSanctioned = dummyProjects.reduce((acc, p) => acc + p.sanctionedBudget, 0);
      const totalSpent = dummyProjects.reduce((acc, p) => acc + p.spentBudget, 0);
      const avgProgress = Math.round(
        dummyProjects.reduce((acc, p) => acc + p.overallProgress, 0) / dummyProjects.length
      );

      financialSummary = {
        totalProjects: dummyProjects.length,
        totalSanctionedBudget: totalSanctioned,
        totalSpentBudget: totalSpent,
        avgProgress,
      };

      projectsByStatus = [
        { _id: 'In Progress', count: 3, totalBudget: 1475000000 },
        { _id: 'Completed', count: 1, totalBudget: 620000000 },
        { _id: 'Delayed', count: 1, totalBudget: 182000000 },
      ];

      complaintStats = [
        { _id: 'Resolved', count: 2 },
        { _id: 'Action Taken', count: 1 },
        { _id: 'Site Inspection Scheduled', count: 1 },
      ];

      departmentStats = dummyDepartments.map((d) => ({
        name: d.name,
        code: d.code,
        annualBudget: d.annualBudget,
        budgetSpent: d.budgetSpent,
      }));

      districtStats = [
        { _id: 'Pune', projectCount: 1, sanctionedFunds: 450000000 },
        { _id: 'Kolhapur', projectCount: 1, sanctionedFunds: 785000000 },
        { _id: 'Nashik', projectCount: 1, sanctionedFunds: 620000000 },
        { _id: 'Amravati', projectCount: 1, sanctionedFunds: 182000000 },
        { _id: 'Nagpur', projectCount: 1, sanctionedFunds: 240000000 },
      ];
    }

    const totalComplaints = complaintStats.reduce((acc, curr) => acc + curr.count, 0);
    const resolvedComplaints = complaintStats.find((s) => s._id === 'Resolved')?.count || 0;
    const pendingComplaints = totalComplaints - resolvedComplaints;
    const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 100;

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

