import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  MapPin,
  Calendar,
  IndianRupee,
  Building,
  UserCheck,
  AlertTriangle,
  Download,
  Image as ImageIcon,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { dummyProjects } from '../data/dummyData';
import { detectProjectDiscrepancies } from '../utils/discrepancyDetector';
import { buildOfficialGovRecords } from '../utils/govDocGenerator';
import Badge from '../components/common/Badge';
import GovDocPreviewModal from '../components/common/GovDocPreviewModal';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(() => {
    return dummyProjects.find((p) => p._id === id || p.projectCode.toUpperCase() === (id || '').toUpperCase()) || null;
  });
  const [loading, setLoading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    setLoading(true);
    projectService
      .getById(id)
      .then((res) => {
        if (res.data) setProject(res.data);
      })
      .catch((err) => {
        const found = dummyProjects.find((p) => p._id === id || p.projectCode.toUpperCase() === (id || '').toUpperCase());
        if (found) setProject(found);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>Loading project details...</div>;
  }

  if (!project) {
    return (
      <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>
        <h2>Project record not found</h2>
        <Link to="/projects" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Directory
        </Link>
      </div>
    );
  }

  const sanctioned = project.sanctionedBudget || 0;
  const allocated = project.allocatedBudget || sanctioned;
  const tenderAmount = project.contractor?.awardedAmount || sanctioned;
  const spent = project.spentBudget || 0;
  const remaining = Math.max(0, sanctioned - spent);
  const spendPercentage = sanctioned > 0 ? ((spent / sanctioned) * 100).toFixed(1) : '0.0';
  const remainingPercentage = sanctioned > 0 ? ((remaining / sanctioned) * 100).toFixed(1) : '0.0';

  const expectedEnd = project.expectedCompletionDate ? new Date(project.expectedCompletionDate) : null;
  const actualEnd = project.actualCompletionDate ? new Date(project.actualCompletionDate) : null;
  const isCompleted = project.status === 'Completed' || project.overallProgress >= 100;
  const isOverdue = !isCompleted && expectedEnd && expectedEnd < new Date();
  const isDelayed = project.status === 'Delayed' || isOverdue;
  const delayDays =
    isOverdue && expectedEnd
      ? Math.max(1, Math.ceil((Date.now() - expectedEnd.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  const discrepancies = detectProjectDiscrepancies(project);
  const modalProjectProxy = {
    id: project.projectCode || project._id,
    title: project.title,
    department: project.department?.code?.replace(/^KA-/, '') || 'PWD',
    districtName: project.location?.district || 'Belagavi',
    budgetLakhs: Math.round((sanctioned / 100000) * 10) / 10,
    utilizedLakhs: Math.round((spent / 100000) * 10) / 10,
    progress: project.overallProgress || 0,
    status: project.status,
    contractor: project.contractor?.company || project.contractor?.name || 'Registered Class-I Contractor',
    sanctionOrder: project.sanctionOrderNo || `GO/KA/${project.projectCode}`,
    sanctionDate: project.sanctionDate,
    startDate: project.startDate,
    expectedCompletionDate: project.expectedCompletionDate,
    actualCompletionDate: project.actualCompletionDate,
    lastInspection: project.updatedAt ? new Date(project.updatedAt).toISOString().split('T')[0] : '2026-12-02',
  };
  const govRecords = buildOfficialGovRecords(modalProjectProxy);

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Header Breadcrumb & Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <Link to="/projects" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          &larr; Back to Public Works Directory
        </Link>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <Badge status={project.status} />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#64748b' }}>{project.projectCode}</span>
        </div>
      </div>

      {/* Main Title & Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)', lineHeight: 1.2 }}>{project.title}</h1>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <span>🏛️ {project.department?.name || 'Public Works'}</span>
            <span>📍 {project.location?.district}, {project.location?.taluka || 'District Block'}</span>
            <span>📜 Sanction No: {project.sanctionOrderNo}</span>
          </div>
        </div>

        <Link to={`/file-complaint?projectId=${project._id}`} className="btn btn-danger" style={{ padding: '0.75rem 1.25rem' }}>
          <AlertTriangle size={18} /> Report Project Discrepancy
        </Link>
      </div>

      {/* Financial Transparency Cards: Allocation, Tender, Expenditure, Remaining Balance */}
      <div className="grid-cols-4" style={{ marginBottom: '1.75rem' }}>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}>FUND ALLOCATION (SANCTIONED)</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', margin: '0.25rem 0' }}>
            ₹{(allocated / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Approved in state sanction order</div>
        </div>

        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}>TENDER / CONTRACT AMOUNT</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#7c3aed', margin: '0.25rem 0' }}>
            ₹{(tenderAmount / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Awarded bid value</div>
        </div>

        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}>TOTAL EXPENDITURE (SPENT)</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
            ₹{(spent / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{spendPercentage}% of sanctioned funds utilized</div>
        </div>

        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 700 }}>REMAINING BALANCE</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#d97706', margin: '0.25rem 0' }}>
            ₹{(remaining / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{remainingPercentage}% unspent balance remaining</div>
        </div>
      </div>

      {/* Physical Progress & Schedule / Delay Tracking Banner */}
      <div
        className="card"
        style={{
          marginBottom: '2.25rem',
          borderLeft: isDelayed ? '4px solid #dc2626' : isCompleted ? '4px solid #10b981' : '4px solid #0284c7',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>PROJECT PROGRESS &amp; SCHEDULE TRACKING</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f294a', marginTop: '0.15rem' }}>
              Physical Completion: {project.overallProgress}% &bull;{' '}
              <span style={{ color: isDelayed ? '#dc2626' : isCompleted ? '#047857' : '#0284c7' }}>
                {isCompleted
                  ? 'Completed'
                  : isDelayed
                  ? `Delayed${delayDays > 0 ? ` (${delayDays} days past target)` : ' — Behind Schedule'}`
                  : 'On Schedule'}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.85rem', color: '#334155' }}>
            <div>
              <strong>Start Date:</strong> {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}
            </div>
            <div>
              <strong>Target Completion:</strong> {expectedEnd ? expectedEnd.toLocaleDateString() : 'N/A'}
            </div>
            {actualEnd && (
              <div>
                <strong>Actual Completion:</strong> {actualEnd.toLocaleDateString()}
              </div>
            )}
            <div>
              <strong>Site Photos:</strong> {project.photoUpdates?.length || 0}
            </div>
          </div>
        </div>
        <div className="progress-bar-bg" style={{ height: '10px' }}>
          <div
            className="progress-bar-fill"
            style={{
              width: `${project.overallProgress}%`,
              background: isDelayed ? '#dc2626' : isCompleted ? '#10b981' : 'var(--primary)',
            }}
          ></div>
        </div>
      </div>

      {/* Automated Discrepancy & Accountability Audit */}
      <div
        className="card"
        style={{
          marginBottom: '2rem',
          backgroundColor: discrepancies.length > 0 ? '#fef2f2' : '#f0fdf4',
          border: discrepancies.length > 0 ? '1px solid #fecaca' : '1px solid #bbf7d0',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: discrepancies.length > 0 ? '0.65rem' : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, fontSize: '0.95rem', color: discrepancies.length > 0 ? '#991b1b' : '#166534' }}>
            {discrepancies.length > 0 ? <ShieldAlert size={19} color="#dc2626" /> : <CheckCircle2 size={19} color="#16a34a" />}
            {discrepancies.length > 0
              ? `Automated Accountability Audit: ${discrepancies.length} Discrepancy Alert(s) Detected`
              : 'Automated Accountability Audit: Financial, Progress & Supporting Documents Verified'}
          </div>
          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: discrepancies.length > 0 ? '#b91c1c' : '#15803d' }}>
            {discrepancies.length > 0 ? 'Review Recommended' : 'Compliant'}
          </span>
        </div>
        {discrepancies.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {discrepancies.map((d, idx) => (
              <div key={idx} style={{ fontSize: '0.84rem', color: '#7f1d1d', backgroundColor: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #fecaca' }}>
                <strong>[{d.severity}] {d.title}:</strong> {d.detail}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Two Column Layout: Details & Milestones */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Left Column: Scope, Milestones, and Cloudinary Media */}
        <div>
          {/* Description */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>Project Scope & Objectives</h3>
            <p style={{ color: '#334155', lineHeight: 1.7, fontSize: '0.95rem' }}>{project.description}</p>
          </div>

          {/* Milestones Timeline */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.25rem' }}>Milestone Execution Timeline</h3>
            {project.milestones && project.milestones.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {project.milestones.map((m, idx) => (
                  <div key={idx} style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '1rem', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{m.title}</span>
                      <Badge status={m.status} />
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0' }}>
                      Target Date: {m.targetDate ? new Date(m.targetDate).toLocaleDateString() : 'N/A'} | Disbursed: ₹{(m.fundDisbursed / 100000 || 0).toFixed(2)} L
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#475569' }}>Completion: {m.progressPercentage}%</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>Milestone checkpoints are being synchronized from department logs.</p>
            )}
          </div>

          {/* Cloudinary Site Photos */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ImageIcon size={20} color="var(--primary)" /> Site Progress Photos (Audited)
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stored on Cloudinary</span>
            </div>

            {project.photoUpdates && project.photoUpdates.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                {project.photoUpdates.map((photo, i) => (
                  <div key={i} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <img src={photo.imageUrl} alt={photo.caption} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                    <div style={{ padding: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <div>{photo.caption || 'Progress snapshot'}</div>
                      <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{new Date(photo.uploadedAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No site photos uploaded yet for this public development work.</p>
            )}
          </div>
        </div>

        {/* Right Column: Contractor, Official Documents, Nodal Officer */}
        <div>
          {/* Contractor Information */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <UserCheck size={18} color="var(--primary)" /> Awarded Contractor
            </h4>
            <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Company:</strong> {project.contractor?.company || 'Contractor Consortium'}</div>
              <div><strong>Representative:</strong> {project.contractor?.name || 'Chief Project Engineer'}</div>
              <div><strong>License ID:</strong> {project.contractor?.licenseNo || 'MH-PWD-2024-C88'}</div>
              <div><strong>Award Amount:</strong> ₹{(project.contractor?.awardedAmount / 100000 || 0).toFixed(2)} Lakhs</div>
            </div>
          </div>

          {/* Sanction & Tender Documents (Cloudinary) */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="var(--primary)" /> Official Documents
            </h4>
            {project.documents && project.documents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {project.documents.map((doc, idx) => (
                  <a
                    key={idx}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.6rem 0.8rem',
                      background: '#f8fafc',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.85rem',
                      color: 'var(--primary)',
                      fontWeight: 600,
                    }}
                  >
                    <span>{doc.title}</span>
                    <Download size={15} />
                  </a>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Digital sanction copies uploaded to Cloudinary will appear here.</p>
            )}
          </div>

          {/* Digital Government Bills & Certificates */}
          <div className="card" style={{ marginBottom: '2rem' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="var(--primary)" /> Digital Govt Bills &amp; Certificates
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {[...govRecords.certificates, ...govRecords.verifiedBills, ...govRecords.materialBills].map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setPreviewDoc({ doc: rec, project: modalProjectProxy })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '0.55rem 0.75rem',
                    background: '#f8fafc',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.82rem',
                    color: '#0f294a',
                    fontWeight: 700,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>{rec.title}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--primary)', whiteSpace: 'nowrap' }}>View &rarr;</span>
                </button>
              ))}
            </div>
          </div>

          {/* Nodal Officer Contact */}
          <div className="card">
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building size={18} color="var(--primary)" /> Department Nodal Officer
            </h4>
            <div style={{ fontSize: '0.85rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div><strong>Officer:</strong> {project.nodalOfficer?.name || 'Executive Engineer'}</div>
              <div><strong>Designation:</strong> {project.nodalOfficer?.designation || 'Divisional Project Supervisor'}</div>
              <div><strong>Email:</strong> {project.nodalOfficer?.email || 'nodal@mahitsetu.gov.in'}</div>
            </div>
          </div>
        </div>
      </div>
      <GovDocPreviewModal
        doc={previewDoc?.doc}
        project={previewDoc?.project}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
};

export default ProjectDetail;

