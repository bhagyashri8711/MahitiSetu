import React, { useState, useEffect } from 'react';
import { IndianRupee, TrendingUp, AlertTriangle, CheckCircle, PieChart, Building, BarChart2 } from 'lucide-react';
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
    totalSpentBudget: 980000000,
    utilizationRate: '63.6',
    totalProjects: 142,
    avgProgress: 68,
  };

  const complaints = data?.complaints || {
    total: 84,
    resolved: 76,
    pending: 8,
    resolutionRate: '90.5%',
  };

  const departments = data?.departments?.length > 0 ? data.departments : [
    { name: 'Public Works Department (PWD)', code: 'PWD', annualBudget: 600000000, budgetSpent: 420000000 },
    { name: 'Water Resources & Irrigation', code: 'WRD', annualBudget: 400000000, budgetSpent: 260000000 },
    { name: 'Public Health & Family Welfare', code: 'PHFW', annualBudget: 350000000, budgetSpent: 210000000 },
    { name: 'School Education & Infrastructure', code: 'SEID', annualBudget: 190000000, budgetSpent: 90000000 },
  ];

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
          Public Fund Allocation & Financial Audit Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Real-time financial audits, budget utilization metrics, and administrative complaint accountability across state departments.
        </p>
      </div>

      {/* Financial Metrics */}
      <div className="grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <StatCard
          icon={IndianRupee}
          label="Total Sanctioned Outlay"
          value={`₹ ${(financials.totalSanctionedBudget / 10000000).toFixed(1)} Cr`}
          subtext="Approved in State Sanction Orders"
          color="#0284c7"
        />
        <StatCard
          icon={TrendingUp}
          label="Actual Disbursed Funds"
          value={`₹ ${(financials.totalSpentBudget / 10000000).toFixed(1)} Cr`}
          subtext={`${financials.utilizationRate}% Fund Utilization`}
          color="#10b981"
        />
        <StatCard
          icon={Building}
          label="Monitored Projects"
          value={financials.totalProjects}
          subtext={`Avg. Progress: ${financials.avgProgress}%`}
          color="#f59e0b"
        />
        <StatCard
          icon={CheckCircle}
          label="Complaint Resolution"
          value={complaints.resolutionRate}
          subtext={`${complaints.resolved} of ${complaints.total} resolved`}
          color="#8b5cf6"
        />
      </div>

      {/* Department Allocations & Expenditure */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BarChart2 size={20} color="var(--primary)" /> Department-wise Budget Outlay & Utilization
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {departments.map((dept, index) => {
              const utilRate = dept.annualBudget > 0 ? ((dept.budgetSpent / dept.annualBudget) * 100).toFixed(0) : 0;
              return (
                <div key={index}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>
                      {dept.name} ({dept.code})
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      ₹{(dept.budgetSpent / 10000000).toFixed(1)} Cr spent of ₹{(dept.annualBudget / 10000000).toFixed(1)} Cr ({utilRate}%)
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
    </div>
  );
};

export default TransparencyDashboard;

