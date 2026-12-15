// Automated Discrepancy & Mismatch Detection Utility
// Cross-checks reported expenditure, physical progress, schedule, and supporting documents

export function detectProjectDiscrepancies(project) {
  if (!project) return [];

  const alerts = [];

  // Normalize values across both MongoDB Project schema and Hierarchy workspace project shape
  const allocated = Number(
    project.sanctionedBudget !== undefined
      ? project.sanctionedBudget
      : (project.budgetLakhs || 0) * 100000
  );
  const tender = Number(
    project.contractor?.awardedAmount !== undefined
      ? project.contractor.awardedAmount
      : (project.tenderLakhs ?? project.budgetLakhs ?? 0) * 100000
  );
  const spent = Number(
    project.spentBudget !== undefined
      ? project.spentBudget
      : (project.utilizedLakhs || 0) * 100000
  );
  const progress = Number(
    project.overallProgress !== undefined ? project.overallProgress : project.progress || 0
  );

  const spendPct = allocated > 0 ? Math.round((spent / allocated) * 100) : 0;

  // 1. Expenditure vs Physical Progress Mismatch (>= 20% gap)
  if (spendPct - progress >= 20) {
    alerts.push({
      code: 'EXP_PROGRESS_MISMATCH',
      severity: 'High',
      title: 'Expenditure vs. Progress Mismatch',
      detail: `${spendPct}% of funds spent while physical progress is only ${progress}% (${spendPct - progress}% gap).`,
    });
  }

  // 2. Budget or Tender Overrun
  if (allocated > 0 && spent > allocated) {
    alerts.push({
      code: 'BUDGET_OVERRUN',
      severity: 'High',
      title: 'Expenditure Exceeds Sanctioned Allocation',
      detail: `Reported expenditure exceeds sanctioned outlay by ${((spent - allocated) / 100000).toFixed(2)} Lakhs.`,
    });
  } else if (allocated > 0 && tender > allocated * 1.05) {
    alerts.push({
      code: 'TENDER_OVERRUN',
      severity: 'Medium',
      title: 'Tender Value Exceeds Sanction Estimate',
      detail: `Awarded contract value exceeds sanctioned estimate by >5%.`,
    });
  }

  // 3. Missing Supporting Documents / Photos
  const billCount =
    (project.verifiedBills?.length || 0) +
    (project.materialBills?.length || 0) +
    (project.documents?.filter((d) => /bill|utilization|voucher|audit/i.test(d.documentType || d.title || '')).length || 0);
  const certCount =
    (project.certificates?.length || 0) + (project.documents?.length || 0);
  const photoCount =
    (project.photos?.length || 0) + (project.photoUpdates?.length || 0);

  if ((project.status === 'Completed' || progress >= 100) && certCount === 0) {
    alerts.push({
      code: 'MISSING_COMPLETION_DOC',
      severity: 'High',
      title: 'Missing Completion / Audit Documents',
      detail: 'Project is marked Completed without uploaded completion or sanction documents.',
    });
  }

  if (spendPct >= 50 && billCount === 0 && project.verifiedBills !== undefined) {
    alerts.push({
      code: 'MISSING_BILLS',
      severity: 'Medium',
      title: 'Unverified Expenditure Without Bills',
      detail: `${spendPct}% funds utilized with 0 verified or material bills attached.`,
    });
  }

  if (progress >= 25 && photoCount === 0) {
    alerts.push({
      code: 'MISSING_SITE_PHOTOS',
      severity: 'Low',
      title: 'Missing Site Progress Photographs',
      detail: `Physical progress is ${progress}% with no geotagged site verification photos.`,
    });
  }

  // 4. Schedule Delay Detection
  const expectedEnd = project.expectedCompletionDate ? new Date(project.expectedCompletionDate) : null;
  const isCompleted = project.status === 'Completed' || progress >= 100;
  if (!isCompleted && (project.status === 'Delayed' || (expectedEnd && expectedEnd < new Date()))) {
    alerts.push({
      code: 'SCHEDULE_DELAY',
      severity: 'Medium',
      title: 'Schedule Delay Detected',
      detail:
        project.status === 'Delayed'
          ? 'Work is flagged as Delayed behind planned milestones.'
          : `Target completion date (${expectedEnd.toLocaleDateString()}) has passed at ${progress}% completion.`,
    });
  }

  // 5. Authority Manual Audit Flag
  if (project.discrepancyFlag) {
    alerts.push({
      code: 'AUTHORITY_AUDIT_FLAG',
      severity: 'High',
      title: 'Flagged in Official Departmental Audit',
      detail: project.auditNotes || 'Flagged by inspecting authority for verification.',
    });
  }

  return alerts;
}
