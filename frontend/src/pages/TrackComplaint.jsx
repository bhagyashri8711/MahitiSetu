import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ShieldAlert, CheckCircle, Clock, AlertTriangle, FileText, Image as ImageIcon, MapPin, Sparkles } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import { dummyComplaints } from '../data/dummyData';
import Badge from '../components/common/Badge';

const TrackComplaint = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState(searchParams.get('id') || 'MS-2026-BEL-01');
  const [complaint, setComplaint] = useState(() => {
    const initId = searchParams.get('id') || 'MS-2026-BEL-01';
    return dummyComplaints.find((c) => c.trackingId === initId) || dummyComplaints[0];
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchComplaint = async (idToSearch) => {
    if (!idToSearch.trim()) return;
    setLoading(true);
    setErrorMsg('');
    const cleanId = idToSearch.trim().toUpperCase();

    try {
      const res = await complaintService.track(cleanId);
      if (res.data) {
        setComplaint(res.data);
      } else {
        const found = dummyComplaints.find((c) => c.trackingId.toUpperCase() === cleanId);
        if (found) setComplaint(found);
        else setErrorMsg(`No grievance record found with tracking ID: ${cleanId}.`);
      }
    } catch (err) {
      const found = dummyComplaints.find((c) => c.trackingId.toUpperCase() === cleanId);
      if (found) {
        setComplaint(found);
      } else {
        setErrorMsg(err.response?.data?.message || `No grievance record found with tracking ID: ${cleanId}.`);
        setComplaint(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setTrackingId(id);
      fetchComplaint(id);
    } else {
      fetchComplaint('MS-2026-BEL-01');
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (trackingId.trim()) {
      setSearchParams({ id: trackingId.trim() });
      fetchComplaint(trackingId.trim());
    }
  };

  const selectSample = (sampleId) => {
    setTrackingId(sampleId);
    setSearchParams({ id: sampleId });
    fetchComplaint(sampleId);
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '840px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
          Track Citizen Grievance & Discrepancy Status
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '620px', margin: '0.5rem auto 0' }}>
          Enter your unique Tracking ID to monitor the departmental investigation, field audit, and resolution progress in real time.
        </p>

        {/* Tracking Search Form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', maxWidth: '520px', margin: '1.75rem auto 0.75rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Enter Tracking ID (e.g. MS-2026-PUN-01)"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            style={{ textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem' }}>
            <Search size={18} /> Track
          </button>
        </form>

        {/* Quick Demo Sample Selector */}
        <div style={{ marginTop: '0.75rem', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
          <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>Try Demo Reports:</span>
          {dummyComplaints.map((c) => (
            <button
              key={c.trackingId}
              type="button"
              onClick={() => selectSample(c.trackingId)}
              style={{
                background: trackingId === c.trackingId ? '#0284c7' : '#e0f2fe',
                color: trackingId === c.trackingId ? '#ffffff' : '#0369a1',
                border: 'none',
                borderRadius: '6px',
                padding: '0.2rem 0.55rem',
                fontSize: '0.775rem',
                fontWeight: 700,
                cursor: 'pointer',
                margin: '0.2rem',
                transition: 'all 0.2s',
              }}
            >
              {c.trackingId} ({c.status})
            </button>
          ))}
        </div>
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
                <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ImageIcon size={16} /> Supporting Technical Evidence & Government Inspection Plates
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {complaint.evidence.map((ev, i) => (
                    <a
                      key={i}
                      href={ev.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'block',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        border: '1.5px solid #cbd5e1',
                        background: '#ffffff',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                        textDecoration: 'none',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                      }}
                    >
                      <div style={{ width: '100%', height: '140px', background: '#f8fafc', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={ev.fileUrl} alt="Inspection Evidence" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      </div>
                      <div style={{ padding: '0.6rem 0.75rem', background: '#f1f5f9', borderTop: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span>{ev.fileType === 'document' ? '📄 Official Report' : '📷 Audit Plate'}</span>
                          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>View &rarr;</span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.2rem' }}>
                          {ev.fileUrl.split('/').pop()}
                        </div>
                      </div>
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
              <div style={{ marginTop: '1.5rem', padding: '1.25rem', backgroundColor: '#f0fdf4', borderRadius: 'var(--radius-md)', border: '1px solid #86efac' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#166534', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CheckCircle size={18} color="#16a34a" /> Official Government Vigilance & Audit Findings:
                  </h4>
                  {complaint.investigationReport.reportDocumentUrl && (
                    <a
                      href={complaint.investigationReport.reportDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: '0.35rem 0.75rem',
                        background: '#16a34a',
                        color: '#ffffff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        borderRadius: '6px',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <FileText size={14} /> Open Official Report PDF/SVG
                    </a>
                  )}
                </div>
                <p style={{ fontSize: '0.875rem', color: '#14532d', marginBottom: '0.6rem', lineHeight: 1.5 }}>
                  {complaint.investigationReport.findings}
                </p>
                {complaint.investigationReport.actionTaken && (
                  <div style={{ fontSize: '0.85rem', color: '#166534', background: '#dcfce7', padding: '0.65rem 0.85rem', borderRadius: '6px' }}>
                    <strong>Action Taken / Contractor Penalty & Rectification:</strong> {complaint.investigationReport.actionTaken}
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

