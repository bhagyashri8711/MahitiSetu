const Project = require('../models/Project');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const AuditLog = require('../models/AuditLog');
const { dummyProjects, dummyComplaints, dummyDepartments } = require('../data/dummyData');
const { sendResponse } = require('../utils/apiResponse');

// Helper: detect expenditure, progress, schedule, and document mismatches on a project
const analyzeProjectDiscrepancies = (p) => {
  const issues = [];
  const sanctioned = Number(p.sanctionedBudget || 0);
  const spent = Number(p.spentBudget || 0);
  const progress = Number(p.overallProgress || 0);
  const spendPct = sanctioned > 0 ? Math.round((spent / sanctioned) * 100) : 0;

  if (spendPct - progress >= 20) {
    issues.push(`Expenditure (${spendPct}%) exceeds physical progress (${progress}%) by ${spendPct - progress}%.`);
  }
  if (sanctioned > 0 && spent > sanctioned) {
    issues.push('Expenditure exceeds sanctioned budget.');
  }
  if ((p.status === 'Completed' || progress >= 100) && (!p.documents || p.documents.length === 0)) {
    issues.push('Completed work missing supporting audit/completion documents.');
  }
  if (p.status === 'Delayed') {
    issues.push('Project execution marked Delayed behind target schedule.');
  }
  return issues;
};

// @desc    Get comprehensive transparency dashboard statistics
// @route   GET /api/analytics/transparency
// @access  Public
const getTransparencyOverview = async (req, res, next) => {
  try {
    let financialSummary = {
      totalProjects: 0,
      totalSanctionedBudget: 0,
      totalAllocatedBudget: 0,
      totalTenderAmount: 0,
      totalSpentBudget: 0,
      avgProgress: 0,
    };
    let projectsByStatus = [];
    let complaintStats = [];
    let departmentStats = [];
    let districtStats = [];
    let discrepancies = [];

    try {
      // 1. Project Financial Aggregations
      const projectFinancials = await Project.aggregate([
        {
          $group: {
            _id: null,
            totalProjects: { $sum: 1 },
            totalSanctionedBudget: { $sum: '$sanctionedBudget' },
            totalAllocatedBudget: {
              $sum: {
                $cond: [{ $gt: ['$allocatedBudget', 0] }, '$allocatedBudget', '$sanctionedBudget'],
              },
            },
            totalTenderAmount: {
              $sum: {
                $cond: [{ $gt: ['$contractor.awardedAmount', 0] }, '$contractor.awardedAmount', '$sanctionedBudget'],
              },
            },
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

      // 6. Automated Discrepancy & Accountability Scan across DB projects
      const allDbProjects = await Project.find()
        .populate('department', 'name code')
        .select('projectCode title sanctionedBudget spentBudget overallProgress status location documents photoUpdates')
        .lean();

      discrepancies = allDbProjects
        .map((p) => {
          const issues = analyzeProjectDiscrepancies(p);
          if (issues.length === 0) return null;
          return {
            _id: p._id,
            projectCode: p.projectCode,
            title: p.title,
            district: p.location?.district || 'Belagavi',
            department: p.department?.name || p.department?.code || 'Department',
            status: p.status,
            spendPct: p.sanctionedBudget > 0 ? Math.round((p.spentBudget / p.sanctionedBudget) * 100) : 0,
            progress: p.overallProgress || 0,
            issues,
          };
        })
        .filter(Boolean);
    } catch (err) {
      // Handled by demo fallback below
    }

    // Fallback to rich demo data if DB is empty or disconnected
    if (financialSummary.totalProjects === 0) {
      const totalSanctioned = dummyProjects.reduce((acc, p) => acc + p.sanctionedBudget, 0);
      const totalAllocated = dummyProjects.reduce(
        (acc, p) => acc + (p.allocatedBudget || p.sanctionedBudget),
        0
      );
      const totalTender = dummyProjects.reduce(
        (acc, p) => acc + (p.contractor?.awardedAmount || p.sanctionedBudget),
        0
      );
      const totalSpent = dummyProjects.reduce((acc, p) => acc + p.spentBudget, 0);
      const avgProgress = Math.round(
        dummyProjects.reduce((acc, p) => acc + p.overallProgress, 0) / dummyProjects.length
      );

      financialSummary = {
        totalProjects: dummyProjects.length,
        totalSanctionedBudget: totalSanctioned,
        totalAllocatedBudget: totalAllocated,
        totalTenderAmount: totalTender,
        totalSpentBudget: totalSpent,
        avgProgress,
      };

      const statusMap = {};
      const districtMap = {};
      dummyProjects.forEach((p) => {
        statusMap[p.status] = statusMap[p.status] || { _id: p.status, count: 0, totalBudget: 0 };
        statusMap[p.status].count += 1;
        statusMap[p.status].totalBudget += p.sanctionedBudget;

        const distName = p.location?.district || 'Belagavi';
        districtMap[distName] = districtMap[distName] || { _id: distName, projectCount: 0, sanctionedFunds: 0 };
        districtMap[distName].projectCount += 1;
        districtMap[distName].sanctionedFunds += p.sanctionedBudget;
      });
      projectsByStatus = Object.values(statusMap);
      districtStats = Object.values(districtMap).sort((a, b) => b.projectCount - a.projectCount);

      complaintStats = [
        { _id: 'Resolved', count: dummyComplaints.filter((c) => c.status === 'Resolved').length },
        { _id: 'Action Taken', count: dummyComplaints.filter((c) => c.status === 'Action Taken').length },
      ];

      departmentStats = dummyDepartments.map((d) => ({
        name: d.name,
        code: d.code,
        annualBudget: d.annualBudget,
        budgetSpent: d.budgetSpent,
      }));
    }

    const totalComplaints = complaintStats.reduce((acc, curr) => acc + curr.count, 0);
    const resolvedComplaints = complaintStats.find((s) => s._id === 'Resolved')?.count || 0;
    const pendingComplaints = totalComplaints - resolvedComplaints;
    const resolutionRate = totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 100;

    const totalSanctioned = financialSummary.totalSanctionedBudget || 0;
    const totalAllocated = financialSummary.totalAllocatedBudget || totalSanctioned;
    const totalTender = financialSummary.totalTenderAmount || totalSanctioned;
    const totalSpent = financialSummary.totalSpentBudget || 0;
    const totalRemaining = Math.max(0, totalSanctioned - totalSpent);

    const completedCount = projectsByStatus.find((s) => s._id === 'Completed')?.count || 0;
    const delayedCount = projectsByStatus.find((s) => s._id === 'Delayed')?.count || 0;
    const inProgressCount = projectsByStatus
      .filter((s) => !['Completed', 'Delayed'].includes(s._id))
      .reduce((acc, s) => acc + s.count, 0);

    return sendResponse(res, 200, 'Transparency analytics retrieved successfully', {
      financials: {
        totalSanctionedBudget: totalSanctioned,
        totalAllocatedBudget: totalAllocated,
        totalTenderAmount: totalTender,
        totalSpentBudget: totalSpent,
        totalRemainingBalance: totalRemaining,
        utilizationRate: totalSanctioned > 0 ? ((totalSpent / totalSanctioned) * 100).toFixed(1) : '0.0',
        remainingRate: totalSanctioned > 0 ? ((totalRemaining / totalSanctioned) * 100).toFixed(1) : '0.0',
        totalProjects: financialSummary.totalProjects,
        avgProgress: Math.round(financialSummary.avgProgress || 0),
      },
      progressSummary: {
        total: financialSummary.totalProjects,
        completed: completedCount,
        inProgress: inProgressCount,
        delayed: delayedCount,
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
      discrepancies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system security & administrative audit trail logs
// @route   GET /api/analytics/audit-logs
// @access  Private (Official / Admin / Auditor)
const getAuditLogs = async (req, res, next) => {
  try {
    const limitNum = Math.min(100, parseInt(req.query.limit, 10) || 40);
    const logs = await AuditLog.find()
      .populate('performedBy', 'name role kgid designation')
      .sort({ timestamp: -1 })
      .limit(limitNum)
      .lean();

    return sendResponse(res, 200, 'Security audit logs retrieved successfully', logs);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransparencyOverview,
  getAuditLogs,
};

