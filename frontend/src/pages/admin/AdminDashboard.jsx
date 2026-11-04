import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, AlertCircle, PlusCircle, CheckCircle, Clock, Building, IndianRupee } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { projectService } from '../../services/projectService';
import { fundService } from '../../services/fundService';
import Badge from '../../components/common/Badge';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Project State
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    department: user?.department?._id || '',
    sanctionedBudget: '',
    sanctionOrderNo: '',
    district: 'Pune',
    startDate: new Date().toISOString().split('T')[0],
    expectedCompletionDate: '',
  });

  // Complaint resolution modal / form
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: 'Site Inspection Scheduled',
    comment: '',
    findings: '',
    actionTaken: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [compRes, projRes] = await Promise.all([
        complaintService.getAll().catch(() => ({ data: [] })),
        projectService.getAll({ limit: 50 }).catch(() => ({ data: [] })),
      ]);
      if (compRes.data) setComplaints(compRes.data);
      if (projRes.data) setProjects(projRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateComplaintStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    try {
      await complaintService.updateStatus(selectedComplaint._id, {
        status: statusUpdate.status,
        comment: statusUpdate.comment,
        investigationFindings: statusUpdate.findings,
        actionTaken: statusUpdate.actionTaken,
      });
      alert('Grievance status and audit trail updated successfully');
      setSelectedComplaint(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update grievance');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Officer Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)' }}>
            Administrative Accountability Console
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Logged in as <strong>{user?.name || 'Department Officer'}</strong> ({user?.role?.toUpperCase()})
            {user?.department?.name && ` | ${user.department.name}`}
          </p>
        </div>

        {/* Tab switchers */}
        <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: '#e2e8f0', padding: '0.3rem', borderRadius: 'var(--radius-md)' }}>
          <button
            onClick={() => setActiveTab('complaints')}
            className="btn"
            style={{
              backgroundColor: activeTab === 'complaints' ? '#ffffff' : 'transparent',
              color: activeTab === 'complaints' ? 'var(--primary)' : 'var(--text-main)',
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
            }}
          >
            <AlertCircle size={16} /> Citizen Grievances ({complaints.length})
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className="btn"
            style={{
              backgroundColor: activeTab === 'projects' ? '#ffffff' : 'transparent',
              color: activeTab === 'projects' ? 'var(--primary)' : 'var(--text-main)',
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
            }}
          >
            <Building size={16} /> Sanctioned Projects ({projects.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>Loading official records...</div>
      ) : activeTab === 'complaints' ? (
        <div>
          {complaints.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <h3>No citizen discrepancies reported yet for your department</h3>
              <p style={{ color: 'var(--text-muted)' }}>All works are currently compliant or no grievances filed.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {complaints.map((c) => (
                <div key={c._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div style={{ flex: 1, minWidth: '280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
                      <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{c.trackingId}</span>
                      <Badge status={c.status} />
                      <span style={{ fontSize: '0.8rem', color: '#b91c1c', fontWeight: 600 }}>{c.category}</span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0.3rem 0' }}>{c.subject}</h3>
                    <p style={{ fontSize: '0.875rem', color: '#334155', marginBottom: '0.5rem' }}>{c.description}</p>

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Project: <strong>{c.project?.title || 'Unknown Project'}</strong> | Filed by: {c.citizenContact?.name || 'Anonymous'}
                    </div>

                    {c.evidence && c.evidence.length > 0 && (
                      <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                        {c.evidence.map((ev, i) => (
                          <a key={i} href={ev.fileUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>
                            [Evidence File #{i + 1}]
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      onClick={() => {
                        setSelectedComplaint(c);
                        setStatusUpdate({
                          status: c.status,
                          comment: '',
                          findings: c.investigationReport?.findings || '',
                          actionTaken: c.investigationReport?.actionTaken || '',
                        });
                      }}
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
                    >
                      Update Investigation &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Modal / Update Box */}
          {selectedComplaint && (
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
              <div className="card" style={{ maxWidth: '580px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                    Official Action: {selectedComplaint.trackingId}
                  </h3>
                  <button onClick={() => setSelectedComplaint(null)} style={{ border: 'none', background: 'none', fontSize: '1.25rem', cursor: 'pointer' }}>&times;</button>
                </div>

                <form onSubmit={handleUpdateComplaintStatus}>
                  <div className="form-group">
                    <label className="form-label">Update Grievance Status</label>
                    <select
                      className="form-control"
                      value={statusUpdate.status}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                    >
                      <option value="Under Review">Under Review</option>
                      <option value="Site Inspection Scheduled">Site Inspection Scheduled</option>
                      <option value="Clarification Requested">Clarification Requested from Contractor</option>
                      <option value="Action Taken">Action Taken</option>
                      <option value="Resolved">Resolved (Rectification Complete)</option>
                      <option value="Rejected">Rejected (Unsubstantiated)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Inspection Officer Findings / Public Remarks</label>
                    <textarea
                      className="form-control"
                      placeholder="e.g. Site visited on 04-Nov by Assistant Engineer. Defective layer scraped off; contractor penalized ₹50,000."
                      value={statusUpdate.findings}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, findings: e.target.value })}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Action Taken / Resolution Summary</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Work re-executed with compliant grade bitumen."
                      value={statusUpdate.actionTaken}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, actionTaken: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                    <button type="button" onClick={() => setSelectedComplaint(null)} className="btn btn-secondary">
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Commit Status & Audit Log
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Projects Tab */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {projects.map((p) => (
            <div key={p._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{p.projectCode}</span>
                  <Badge status={p.status} />
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0.3rem 0' }}>{p.title}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Sanction: ₹{(p.sanctionedBudget / 100000).toFixed(2)} L | Spent: ₹{(p.spentBudget / 100000).toFixed(2)} L | Progress: {p.overallProgress}%
                </div>
              </div>
              <a href={`/projects/${p._id}`} className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                View Project Page &rarr;
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

