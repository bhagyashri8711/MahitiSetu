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
    <div className="container" style={{ paddingTop: '0.8rem', paddingBottom: '0.85rem', maxWidth: '1080px' }}>
      {/* Compact Header + Search Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--secondary)', margin: 0 }}>
            Track Citizen Complaint &amp; Discrepancy Status
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.15rem 0 0' }}>
            Enter a Tracking ID or Project Name / Code to inspect complaints, field audits, and actions taken.
          </p>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.45rem', flex: '1 1 380px', maxWidth: '500px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Tracking ID (e.g. MS-2026-...) or Project Name / Code"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            style={{ fontWeight: 600, padding: '0.42rem 0.65rem', fontSize: '0.84rem' }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.42rem 1rem', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
            <Search size={15} /> Track
          </button>
          {(complaint || errorMsg) && (
            <button type="button" onClick={clearSelection} className="btn btn-secondary" style={{ padding: '0.42rem 0.8rem', fontSize: '0.84rem', whiteSpace: 'nowrap' }}>
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Multiple matches selector when searching by Project Name/Code */}
      {matchingList.length > 1 && (
        <div className="card" style={{ marginBottom: '0.75rem', padding: '0.65rem 0.9rem', backgroundColor: '#f8fafc' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.35rem' }}>
            Found {matchingList.length} complaints matching this project (click to inspect):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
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
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.76rem',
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

      {loading && <div style={{ textAlign: 'center', padding: '1.5rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Searching complaint registry...</div>}

      {errorMsg && (
        <div className="card" style={{ textAlign: 'center', padding: '1.25rem', borderLeft: '4px solid #ef4444', marginBottom: '0.85rem' }}>
          <AlertTriangle size={26} color="#ef4444" style={{ margin: '0 auto 0.35rem' }} />
          <h3 style={{ fontSize: '1.05rem', color: '#991b1b', margin: 0 }}>Complaint Not Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.85rem' }}>{errorMsg}</p>
        </div>
      )}

      {/* Real Action-Taken / Resolved Projects & Complaints List */}
      {!complaint && !loading && (
        <div className="card" style={{ padding: '1rem 1.15rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f294a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle size={17} color="#16a34a" />
              Projects With Action Taken / Resolved Complaints
            </h2>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {actionTakenList.length} Record(s)
            </span>
          </div>

          {loadingActionTaken ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '0.35rem 0' }}>
              Loading action-taken complaints...
            </div>
          ) : actionTakenList.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '0.35rem 0' }}>
              No action-taken complaints recorded yet. Use the search box above to look up any newly filed Tracking ID or project.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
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
                    padding: '0.65rem 0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.85rem',
                    width: '100%',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.88rem' }}>
                        {item.trackingId}
                      </span>
                      {item.project?.projectCode && (
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', background: '#e2e8f0', padding: '0.08rem 0.4rem', borderRadius: '4px' }}>
                          {item.project.projectCode}
                        </span>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.85rem', marginTop: '0.15rem' }}>
                      {item.project?.title || item.subject}
                    </div>
                    {item.investigationReport?.actionTaken && (
                      <div style={{ fontSize: '0.77rem', color: '#166534', marginTop: '0.15rem' }}>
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '0.85rem', alignItems: 'start' }}>
          {/* LEFT COLUMN: Header Meta + Subject/Description + Evidence */}
          <div className="card" style={{ padding: '0.95rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.55rem' }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>COMPLAINT TRACKING ID</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1 }}>{complaint.trackingId}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Submitted on: {new Date(complaint.createdAt).toLocaleDateString()}
                </div>
              </div>
              <Badge status={complaint.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.78rem', backgroundColor: '#f8fafc', padding: '0.55rem 0.7rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Associated Project:</strong>{' '}
                <span style={{ color: '#0f294a', fontWeight: 600 }}>{complaint.project?.title || 'State Development Work'}</span>
              </div>
              <div>
                <strong>Category:</strong>
                <div style={{ color: '#b91c1c', fontWeight: 700 }}>{complaint.category}</div>
              </div>
              <div>
                <strong>Department:</strong>
                <div style={{ color: '#334155', fontWeight: 600 }}>{complaint.department?.name || 'Public Works'}</div>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: '0 0 0.25rem', color: '#0f294a' }}>
                Subject: {complaint.subject}
              </h3>
              <p style={{ color: '#334155', fontSize: '0.81rem', lineHeight: 1.45, margin: 0 }}>
                {complaint.description}
              </p>
            </div>

            {complaint.evidence && complaint.evidence.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#0f294a' }}>
                  <ImageIcon size={14} /> Supporting Evidence &amp; Inspection Plates ({complaint.evidence.length})
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.55rem' }}>
                  {complaint.evidence.map((ev, i) => (
                    <a
                      key={i}
                      href={ev.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        border: '1px solid #cbd5e1',
                        background: '#f8fafc',
                        padding: '0.35rem 0.5rem',
                        textDecoration: 'none',
                      }}
                    >
                      <img src={ev.fileUrl} alt="Evidence" style={{ width: '48px', height: '42px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0, backgroundColor: '#fff' }} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--primary)' }}>
                          {ev.fileType === 'document' ? '📄 Report' : '📷 Audit Plate'}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ev.fileUrl.split('/').pop()}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Investigation Trail & Audit Findings */}
          <div className="card" style={{ padding: '0.95rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0f294a' }}>
              <Clock size={16} color="var(--primary)" /> Investigation &amp; Accountability Trail
            </h3>

            {complaint.statusHistory && complaint.statusHistory.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {complaint.statusHistory.map((item, idx) => (
                  <div key={idx} style={{ borderLeft: '2px solid var(--primary)', paddingLeft: '0.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.35rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0f294a' }}>{item.status}</span>
                      <span style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#475569', margin: '0.1rem 0 0', lineHeight: 1.35 }}>
                      {item.comment}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: 0 }}>No status events recorded yet.</p>
            )}

            {complaint.investigationReport?.findings && (
              <div style={{ padding: '0.7rem 0.85rem', backgroundColor: '#f0fdf4', borderRadius: '6px', border: '1px solid #86efac' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <h4 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#166534', margin: 0, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <CheckCircle size={15} color="#16a34a" /> Official Vigilance &amp; Audit Findings
                  </h4>
                  {complaint.investigationReport.reportDocumentUrl && (
                    <a
                      href={complaint.investigationReport.reportDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        padding: '0.22rem 0.55rem',
                        background: '#16a34a',
                        color: '#ffffff',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        borderRadius: '5px',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <FileText size={12} /> Open Official Report
                    </a>
                  )}
                </div>
                <p style={{ fontSize: '0.78rem', color: '#14532d', margin: '0 0 0.4rem', lineHeight: 1.4 }}>
                  {complaint.investigationReport.findings}
                </p>
                {complaint.investigationReport.actionTaken && (
                  <div style={{ fontSize: '0.77rem', color: '#166534', background: '#dcfce7', padding: '0.45rem 0.6rem', borderRadius: '5px', lineHeight: 1.35 }}>
                    <strong>Action Taken:</strong> {complaint.investigationReport.actionTaken}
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

