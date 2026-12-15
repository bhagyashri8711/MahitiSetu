import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle, Clock, AlertTriangle, FileText, Image as ImageIcon } from 'lucide-react';
import { complaintService } from '../services/complaintService';
import Badge from '../components/common/Badge';

const TrackComplaint = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [queryInput, setQueryInput] = useState(searchParams.get('id') || searchParams.get('q') || '');
  const [complaint, setComplaint] = useState(null);
  const [matchingList, setMatchingList] = useState([]);
  const [actionTakenList, setActionTakenList] = useState([]);
  const [loadingActionTaken, setLoadingActionTaken] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Load only real complaints where official action has been taken / resolved
  useEffect(() => {
    let mounted = true;
    setLoadingActionTaken(true);
    complaintService
      .getActionTaken()
      .then((res) => {
        if (mounted && Array.isArray(res.data)) {
          setActionTakenList(res.data);
        }
      })
      .catch(() => {
        if (mounted) setActionTakenList([]);
      })
      .finally(() => {
        if (mounted) setLoadingActionTaken(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const fetchByTrackingId = async (idToSearch) => {
    if (!idToSearch.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setMatchingList([]);
    const cleanId = idToSearch.trim().toUpperCase();

    try {
      const res = await complaintService.track(cleanId);
      if (res.data) {
        setComplaint(res.data);
      } else {
        setComplaint(null);
        setErrorMsg(`No complaint record found with tracking ID: ${cleanId}.`);
      }
    } catch (err) {
      setComplaint(null);
      setErrorMsg(err.response?.data?.message || `No complaint record found with tracking ID: ${cleanId}.`);
    } finally {
      setLoading(false);
    }
  };

  const searchByQuery = async (rawQuery) => {
    const cleanQuery = rawQuery.trim();
    if (!cleanQuery) return;
    setLoading(true);
    setErrorMsg('');
    setComplaint(null);
    setMatchingList([]);

    try {
      const res = await complaintService.search(cleanQuery);
      const matches = Array.isArray(res.data) ? res.data : [];
      if (matches.length === 1) {
        setComplaint(matches[0]);
      } else if (matches.length > 1) {
        setMatchingList(matches);
        setComplaint(matches[0]);
      } else {
        setErrorMsg(`No complaint record found for "${cleanQuery}". Only projects with a filed complaint can be tracked.`);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || `Unable to search complaints for "${cleanQuery}".`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const idParam = searchParams.get('id');
    const qParam = searchParams.get('q');
    if (idParam) {
      setQueryInput(idParam);
      fetchByTrackingId(idParam);
    } else if (qParam) {
      setQueryInput(qParam);
      searchByQuery(qParam);
    } else {
      setQueryInput('');
      setComplaint(null);
      setMatchingList([]);
      setErrorMsg('');
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = queryInput.trim();
    if (!q) return;
    setSearchParams({ q });
  };

  const selectComplaint = (selected) => {
    setQueryInput(selected.trackingId);
    setSearchParams({ id: selected.trackingId });
  };

  const clearSelection = () => {
    setQueryInput('');
    setComplaint(null);
    setMatchingList([]);
    setErrorMsg('');
    setSearchParams({});
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '840px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
          Track Citizen Complaint &amp; Discrepancy Status
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '640px', margin: '0.5rem auto 0' }}>
          Enter a Tracking ID or Project Name / Project Code to monitor complaints filed by citizens, departmental inspection, and actions taken.
        </p>

        {/* Tracking Search Form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', maxWidth: '580px', margin: '1.75rem auto 0.75rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Enter Tracking ID (e.g. MS-2026-...) or Project Name / Code"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            style={{ fontWeight: 600 }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem', whiteSpace: 'nowrap' }}>
            <Search size={18} /> Track
          </button>
          {(complaint || errorMsg) && (
            <button type="button" onClick={clearSelection} className="btn btn-secondary" style={{ padding: '0.65rem 1rem', whiteSpace: 'nowrap' }}>
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Multiple matches selector when searching by Project Name/Code */}
      {matchingList.length > 1 && (
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem', backgroundColor: '#f8fafc' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.5rem' }}>
            Found {matchingList.length} complaints matching this project (click to inspect):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {matchingList.map((m) => (
              <button
                key={m.trackingId}
                type="button"
                onClick={() => setComplaint(m)}
                style={{
                  background: complaint?.trackingId === m.trackingId ? '#0284c7' : '#e0f2fe',
                  color: complaint?.trackingId === m.trackingId ? '#ffffff' : '#0369a1',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {m.trackingId} &bull; {m.status}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>Searching complaint registry...</div>}

      {errorMsg && (
        <div className="card" style={{ textAlign: 'center', padding: '2rem', borderLeft: '4px solid #ef4444', marginBottom: '1.5rem' }}>
          <AlertTriangle size={32} color="#ef4444" style={{ margin: '0 auto 0.5rem' }} />
          <h3 style={{ fontSize: '1.15rem', color: '#991b1b' }}>Complaint Not Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{errorMsg}</p>
        </div>
      )}

      {/* Real Action-Taken / Resolved Projects & Complaints List */}
      {!complaint && !loading && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f294a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle size={18} color="#16a34a" />
              Projects With Action Taken / Resolved Complaints
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {actionTakenList.length} Record(s)
            </span>
          </div>

          {loadingActionTaken ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '0.5rem 0' }}>
              Loading action-taken complaints...
            </div>
          ) : actionTakenList.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '0.5rem 0' }}>
              No action-taken complaints recorded yet. Use the search box above to look up any newly filed Tracking ID or project.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {actionTakenList.map((item) => (
                <button
                  key={item._id || item.trackingId}
                  type="button"
                  onClick={() => selectComplaint(item)}
                  style={{
                    textAlign: 'left',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '0.85rem 1rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '1rem',
                    width: '100%',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.92rem' }}>
                        {item.trackingId}
                      </span>
                      {item.project?.projectCode && (
                        <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', background: '#e2e8f0', padding: '0.1rem 0.45rem', borderRadius: '4px' }}>
                          {item.project.projectCode}
                        </span>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                      {item.project?.title || item.subject}
                    </div>
                    {item.investigationReport?.actionTaken && (
                      <div style={{ fontSize: '0.8rem', color: '#166534', marginTop: '0.2rem' }}>
                        <strong>Action Taken:</strong> {item.investigationReport.actionTaken}
                      </div>
                    )}
                  </div>
                  <div style={{ flexShrink: 0 }}>
                    <Badge status={item.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {complaint && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Header Card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>COMPLAINT TRACKING ID</span>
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

