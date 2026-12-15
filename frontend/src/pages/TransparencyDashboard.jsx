import React, { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, AlertTriangle, CheckCircle, Building, BarChart2, Clock, Wallet, FileSpreadsheet } from 'lucide-react';
import { fundService } from '../services/fundService';
import StatCard from '../components/common/StatCard';

const TransparencyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fundService
      .getTransparencyStats()
      .then((res) => {
        if (res.data) setData(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>Loading government financial audit records...</div>;
  }

  const financials = data?.financials || {
    totalSanctionedBudget: 1540000000,
    totalAllocatedBudget: 1540000000,
    totalTenderAmount: 1480000000,
    totalSpentBudget: 980000000,
    totalRemainingBalance: 560000000,
    utilizationRate: '63.6',
    remainingRate: '36.4',
    totalProjects: 14,
    avgProgress: 68,
  };

  const totalSanctioned = financials.totalSanctionedBudget || 0;
  const totalTender = financials.totalTenderAmount || totalSanctioned;
  const totalSpent = financials.totalSpentBudget || 0;
  const totalRemaining =
    financials.totalRemainingBalance !== undefined
      ? financials.totalRemainingBalance
      : Math.max(0, totalSanctioned - totalSpent);
  const remainingRate =
    financials.remainingRate ||
    (totalSanctioned > 0 ? ((totalRemaining / totalSanctioned) * 100).toFixed(1) : '0.0');

  const progressSummary = data?.progressSummary || {
    total: financials.totalProjects || 0,
    completed: 0,
    inProgress: financials.totalProjects || 0,
    delayed: 0,
    avgProgress: financials.avgProgress || 0,
  };

  const complaints = data?.complaints || {
    total: 0,
    resolved: 0,
    pending: 0,
    resolutionRate: '100%',
  };

  const departments = data?.departments?.length > 0 ? data.departments : [
    { name: 'Public Works Department (PWD)', code: 'KA-PWD', annualBudget: 600000000, budgetSpent: 420000000 },
    { name: 'Water Resources & Irrigation', code: 'KA-WRD', annualBudget: 400000000, budgetSpent: 260000000 },
    { name: 'Public Health & Family Welfare', code: 'KA-HLTH', annualBudget: 350000000, budgetSpent: 210000000 },
    { name: 'School Education & Infrastructure', code: 'KA-EDU', annualBudget: 190000000, budgetSpent: 90000000 },
  ];

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2.25rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
          Public Fund Allocation &amp; Financial Audit Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Real-time financial transparency: fund allocations, tender values, total expenditure, remaining balances, and physical project progress across Karnataka departments.
        </p>
      </div>

      {/* Primary Financial Transparency KPIs */}
      <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard
          icon={IndianRupee}
          label="Fund Allocation (Sanctioned)"
          value={`₹ ${(totalSanctioned / 10000000).toFixed(1)} Cr`}
          subtext="Approved State Plan Outlay"
          color="#0284c7"
        />
        <StatCard
          icon={FileSpreadsheet}
          label="Total Tender / Award Value"
          value={`₹ ${(totalTender / 10000000).toFixed(1)} Cr`}
          subtext="Contracted Work Orders Value"
          color="#7c3aed"
        />
        <StatCard
          icon={TrendingUp}
          label="Total Expenditure (Spent)"
          value={`₹ ${(totalSpent / 10000000).toFixed(1)} Cr`}
          subtext={`${financials.utilizationRate}% of Allocation Utilized`}
          color="#10b981"
        />
        <StatCard
          icon={Wallet}
          label="Remaining Treasury Balance"
          value={`₹ ${(totalRemaining / 10000000).toFixed(1)} Cr`}
          subtext={`${remainingRate}% Unspent & Available`}
          color="#f59e0b"
        />
      </div>

      {/* Project Progress Tracking Overview Bar */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.35rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f294a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building size={19} color="var(--primary)" /> Physical Project Progress &amp; Schedule Status ({progressSummary.total} Works)
          </h3>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0284c7' }}>
            Average Physical Completion: {progressSummary.avgProgress}%
          </span>
        </div>

        <div className="progress-bar-bg" style={{ height: '10px', marginBottom: '1.1rem' }}>
          <div className="progress-bar-fill" style={{ width: `${Math.min(progressSummary.avgProgress, 100)}%` }}></div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#065f46' }}>COMPLETED WORKS</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#047857' }}>{progressSummary.completed}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af' }}>IN PROGRESS / ON TRACK</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1d4ed8' }}>{progressSummary.inProgress}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#991b1b' }}>DELAYED WORKS FLAGGED</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#dc2626' }}>{progressSummary.delayed}</div>
          </div>
          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '8px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#5b21b6' }}>COMPLAINT RESOLUTION</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#6d28d9' }}>{complaints.resolutionRate}</div>
          </div>
        </div>
      </div>

      {/* Department Allocations & Expenditure */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={20} color="var(--primary)" /> Department-wise Allocation, Expenditure &amp; Balance
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {departments.map((dept, index) => {
              const allocCr = (dept.annualBudget || 0) / 10000000;
              const spentCr = (dept.budgetSpent || 0) / 10000000;
              const balanceCr = Math.max(0, allocCr - spentCr);
              const utilRate = dept.annualBudget > 0 ? ((dept.budgetSpent / dept.annualBudget) * 100).toFixed(0) : 0;
              return (
                <div key={index}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.88rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>
                      {dept.name} ({dept.code})
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      Allocated: <strong>₹{allocCr.toFixed(1)} Cr</strong> &bull; Spent: <strong style={{ color: '#047857' }}>₹{spentCr.toFixed(1)} Cr</strong> ({utilRate}%) &bull; Balance: <strong style={{ color: '#b45309' }}>₹{balanceCr.toFixed(1)} Cr</strong>
                    </span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: '10px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${Math.min(utilRate, 100)}%`,
                        background: utilRate > 80 ? '#10b981' : utilRate > 40 ? '#0284c7' : '#f59e0b',
                      }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Grievance Redressal Ratio */}
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} color="#f59e0b" /> Public Vigilance Metrics
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.9rem' }}>
            <div style={{ padding: '0.85rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>TOTAL COMPLAINTS FILED</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)' }}>{complaints.total} Reports</div>
            </div>

            <div style={{ padding: '0.85rem', backgroundColor: '#ecfdf5', borderRadius: 'var(--radius-md)', border: '1px solid #a7f3d0' }}>
              <div style={{ color: '#065f46', fontSize: '0.8rem' }}>RESOLVED / RECTIFIED</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#047857' }}>{complaints.resolved} Cases</div>
            </div>

            <div style={{ padding: '0.85rem', backgroundColor: '#fffbeb', borderRadius: 'var(--radius-md)', border: '1px solid #fde68a' }}>
              <div style={{ color: '#92400e', fontSize: '0.8rem' }}>UNDER ACTIVE FIELD INSPECTION</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#b45309' }}>{complaints.pending} Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Automated Discrepancy & Accountability Monitor */}
      <div className="card" style={{ marginTop: '2rem', padding: '1.4rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f294a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={19} color="#dc2626" /> Automated Expenditure, Progress &amp; Document Discrepancy Monitor
          </h3>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: (data?.discrepancies?.length || 0) > 0 ? '#dc2626' : '#15803d' }}>
            {(data?.discrepancies?.length || 0) > 0 ? `${data.discrepancies.length} Project(s) Flagged` : 'All Projects Compliant'}
          </span>
        </div>

        {(data?.discrepancies?.length || 0) === 0 ? (
          <div style={{ fontSize: '0.88rem', color: '#15803d', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
            No expenditure-vs-progress mismatches or missing-document discrepancies detected across monitored projects.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.9rem' }}>
            {data.discrepancies.map((item) => (
              <div key={item._id || item.projectCode} style={{ padding: '0.9rem 1rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, color: '#991b1b', marginBottom: '0.25rem' }}>
                  <span>{item.projectCode}</span>
                  <span>{item.district} &bull; {item.status}</span>
                </div>
                <div style={{ fontWeight: 800, color: '#0f294a', fontSize: '0.92rem', marginBottom: '0.35rem' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '0.4rem' }}>
                  Expenditure: <strong>{item.spendPct}%</strong> &bull; Physical Progress: <strong>{item.progress}%</strong>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.8rem', color: '#991b1b' }}>
                  {item.issues.map((iss, idx) => (
                    <li key={idx}>{iss}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransparencyDashboard;

