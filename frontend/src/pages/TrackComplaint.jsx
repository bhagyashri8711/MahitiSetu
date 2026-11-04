import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ShieldAlert, CheckCircle, Clock, AlertTriangle, FileText, Image as ImageIcon, MapPin } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import Badge from '../components/common/Badge';

const TrackComplaint = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchComplaint = async (idToSearch) => {
    if (!idToSearch.trim()) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await complaintService.track(idToSearch.trim());
      if (res.data) {
        setComplaint(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No complaint found matching this Tracking ID.');
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setTrackingId(id);
      fetchComplaint(id);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (trackingId.trim()) {
      setSearchParams({ id: trackingId.trim() });
      fetchComplaint(trackingId.trim());
    }
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '820px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>Track Citizen Grievance & Discrepancy Status</h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '580px', margin: '0.5rem auto 0' }}>
          Enter your unique Tracking ID to monitor the departmental investigation, field audit, and resolution progress in real time.
        </p>

        {/* Tracking Search Form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', maxWidth: '520px', margin: '1.75rem auto 0' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Enter Tracking ID (e.g. MS-2026-AB1234)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            style={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
            <Search size={18} /> Track
          </button>
        </form>
      </div>

      {loading && <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Searching government grievance registry...</div>}

      {errorMsg && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', borderLeft: '4px solid #ef4444' }}>
          <AlertTriangle size={32} color="#ef4444" style={{ margin: '0 auto 0.5rem' }} />
          <h3 style={{ fontSize: '1.15rem', color: '#991b1b' }}>Tracking ID Not Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{errorMsg}</p>
        </div>
      )}

      {complaint && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>GRIEVANCE TRACKING ID</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{complaint.trackingId}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Submitted on: {new Date(complaint.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div>
                <Badge status={complaint.status} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', fontSize: '0.875rem' }}>
              <div>
                <strong>Associated Project:</strong>
                <div style={{ color: '#334155', marginTop: '0.2rem' }}>{complaint.project?.title || 'State Development Work'}</div>
              </div>
              <div>
                <strong>Discrepancy Category:</strong>
                <div style={{ color: '#b91c1c', fontWeight: 600, marginTop: '0.2rem' }}>{complaint.category}</div>
              </div>
              <div>
                <strong>Department:</strong>
                <div style={{ color: '#334155', marginTop: '0.2rem' }}>{complaint.department?.name || 'Public Works'}</div>
              </div>
            </div>
          </div>

          {/* Grievance Details & Citizen Evidence */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem' }}>Subject: {complaint.subject}</h3>
            <p style={{ color: '#334155', fontSize: '0.925rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              {complaint.description}
            </p>

            {complaint.evidence && complaint.evidence.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ImageIcon size={16} /> Supporting Photo & Document Evidence (Cloudinary)
                </h4>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {complaint.evidence.map((ev, i) => (
                    <a key={i} href={ev.fileUrl} target="_blank" rel="noreferrer" style={{ display: 'block', width: '100px', height: '100px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                      <img src={ev.fileUrl} alt="Evidence" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Investigation & Redressal Timeline */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="var(--primary)" /> Investigation & Accountability Trail
            </h3>

            {complaint.statusHistory && complaint.statusHistory.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {complaint.statusHistory.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '1rem', borderLeft: '2px solid var(--primary)', paddingLeft: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.status}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(item.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.2rem' }}>
                        {item.comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No status events recorded yet.</p>
            )}

            {/* Official Investigation Report If Resolved */}
            {complaint.investigationReport?.findings && (
              <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#f0fdf4', borderRadius: 'var(--radius-md)', border: '1px solid #bbf7d0' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#166534', marginBottom: '0.4rem' }}>
                  Official Department Inspection Findings:
                </h4>
                <p style={{ fontSize: '0.875rem', color: '#14532d', marginBottom: '0.5rem' }}>
                  {complaint.investigationReport.findings}
                </p>
                {complaint.investigationReport.actionTaken && (
                  <div style={{ fontSize: '0.85rem', color: '#166534' }}>
                    <strong>Action Taken / Contractor Rectification:</strong> {complaint.investigationReport.actionTaken}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackComplaint;

