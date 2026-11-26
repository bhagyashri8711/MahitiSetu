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
} from 'lucide-react';
import { projectService } from '../services/projectService';
import { dummyProjects } from '../data/dummyData';
import Badge from '../components/common/Badge';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(() => {
    return dummyProjects.find((p) => p._id === id || p.projectCode.toUpperCase() === (id || '').toUpperCase()) || null;
  });
  const [loading, setLoading] = useState(false);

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

  const spendPercentage = project.sanctionedBudget > 0 ? ((project.spentBudget / project.sanctionedBudget) * 100).toFixed(1) : 0;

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
          <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <span>🏛️ {project.department?.name || 'Public Works'}</span>
            <span>📍 {project.location?.district}, {project.location?.taluka || 'District Block'}</span>
            <span>📜 Sanction No: {project.sanctionOrderNo}</span>
          </div>
        </div>

        <Link to={`/file-complaint?projectId=${project._id}`} className="btn btn-danger" style={{ padding: '0.75rem 1.25rem' }}>
          <AlertTriangle size={18} /> Report Project Discrepancy
        </Link>
      </div>

      {/* Financial Accountability Cards */}
      <div className="grid-cols-3" style={{ marginBottom: '2.5rem' }}>
        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>SANCTIONED BUDGET</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary)', margin: '0.25rem 0' }}>
            ₹{(project.sanctionedBudget / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Approved in state budget sanction</div>
        </div>

        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>DISBURSED / SPENT FUNDS</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981', margin: '0.25rem 0' }}>
            ₹{(project.spentBudget / 100000).toFixed(2)} Lakhs
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{spendPercentage}% of total sanction utilized</div>
        </div>

        <div className="card">
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>PHYSICAL COMPLETION</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b', margin: '0.25rem 0' }}>
            {project.overallProgress}%
          </div>
          <div className="progress-bar-bg" style={{ marginTop: '0.5rem' }}>
            <div className="progress-bar-fill" style={{ width: `${project.overallProgress}%` }}></div>
          </div>
        </div>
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
    </div>
  );
};

export default ProjectDetail;

