import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  ChevronRight,
  ArrowLeft,
  Camera,
  FileText,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  IndianRupee,
  X,
  Upload,
  Wrench,
  Droplets,
  ShieldAlert,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AUTHORITY_DEPARTMENTS, JURISDICTION_HIERARCHY, getDefaultPhotosForProject } from '../data/authorityHierarchy';
import { syncService } from '../services/syncService';
import { complaintService } from '../services/complaintService';
import { detectProjectDiscrepancies } from '../utils/discrepancyDetector';
import GovDocPreviewModal from '../components/common/GovDocPreviewModal';

const ISSUE_TYPES = [
  { id: 'money', label: 'Bill Mismatch / Fund Fraud', icon: ShieldAlert, color: '#7c3aed', bg: '#ede9fe' },
  { id: 'quality', label: 'Damaged / Poor Quality Work', icon: Wrench, color: '#dc2626', bg: '#fee2e2' },
  { id: 'delay', label: 'Work Stopped / Delayed', icon: Clock, color: '#d97706', bg: '#fef3c7' },
  { id: 'water', label: 'Water / Drainage Issue', icon: Droplets, color: '#0284c7', bg: '#e0f2fe' },
  { id: 'other', label: 'Other Problem', icon: HelpCircle, color: '#475569', bg: '#f1f5f9' },
];

const VotingCitizenDashboard = () => {
  const { user } = useAuth();
  const [departmentId, setDepartmentId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [talukaId, setTalukaId] = useState('');
  const [gramPanchayatId, setGramPanchayatId] = useState('');
  const [syncTick, setSyncTick] = useState(0);

  // Modals: 'photos' | 'bills' | 'contractor' | 'report'
  const [activeModal, setActiveModal] = useState(null);
  const [reportStep, setReportStep] = useState(1);
  const [reportData, setReportData] = useState({ issueType: '', photoName: '', photoFile: null, note: '' });
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    const onSync = () => setSyncTick((t) => t + 1);
    window.addEventListener('mahitsetu-sync', onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener('mahitsetu-sync', onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const selectedDept = useMemo(
    () => AUTHORITY_DEPARTMENTS.find((d) => d.id === departmentId) || null,
    [departmentId]
  );
  const selectedDistrict = useMemo(
    () => JURISDICTION_HIERARCHY.find((d) => d.id === districtId) || null,
    [districtId]
  );
  const selectedTaluk = useMemo(
    () => selectedDistrict?.taluks.find((t) => t.id === talukaId) || null,
    [selectedDistrict, talukaId]
  );
  const selectedGP = useMemo(
    () => selectedTaluk?.gramPanchayats.find((g) => g.id === gramPanchayatId) || null,
    [selectedTaluk, gramPanchayatId]
  );

  const projects = useMemo(() => {
    if (!departmentId || !districtId) return [];
    return syncService.getSyncedProjectsForJurisdiction({
      departmentId,
      districtId,
      talukaId,
      gramPanchayatId,
    });
  }, [departmentId, districtId, talukaId, gramPanchayatId, syncTick]);

  const formatMoney = (lakhs) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Crore`;
    return `₹${lakhs.toFixed(1)} Lakhs`;
  };

  const getSimpleStatus = (status) => {
    if (status === 'Completed') return { label: 'Completed', bg: '#dcfce7', color: '#15803d', icon: CheckCircle2 };
    if (status === 'Delayed') return { label: 'Delayed / Issue Reported', bg: '#fee2e2', color: '#b91c1c', icon: AlertTriangle };
    return { label: 'Work in Progress', bg: '#e0f2fe', color: '#0369a1', icon: Clock };
  };

  const openReportModal = (project) => {
    setActiveModal({ type: 'report', project });
    setReportStep(1);
    setReportData({ issueType: '', photoName: '', photoFile: null, note: '' });
    setReportSuccess(null);
  };

  const mapIssueToCategory = (issueId) => {
    if (issueId === 'money') return 'Fund Misappropriation Discrepancy';
    if (issueId === 'quality') return 'Substandard Material Used';
    if (issueId === 'delay') return 'Severe Delay in Execution';
    if (issueId === 'water') return 'Public Safety Hazard';
    return 'Other';
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!activeModal?.project) return;
    setReportSubmitting(true);

    const p = activeModal.project;
    const issueLabel = ISSUE_TYPES.find((i) => i.id === reportData.issueType)?.label || 'Citizen Issue';
    const subjectText = `${issueLabel} — ${p.title}`;
    const descText =
      (reportData.note || '').trim().length >= 10
        ? reportData.note.trim()
        : `Citizen discrepancy report (${issueLabel}) filed for ${p.title} at ${selectedGP?.name || selectedTaluk?.name || selectedDistrict?.name}.`;

    let finalTrackingId = '';
    try {
      const formData = new FormData();
      formData.append('projectId', p.id);
      formData.append('projectCode', p.id);
      formData.append('projectTitle', p.title);
      formData.append('departmentCode', selectedDept?.code || p.department || 'PWD');
      formData.append('category', mapIssueToCategory(reportData.issueType));
      formData.append('subject', subjectText);
      formData.append('description', descText);
      formData.append('citizenName', user?.name || 'Voting Citizen');
      formData.append('citizenEmail', user?.email || '');
      formData.append('citizenPhone', user?.phone || '');
      formData.append('state', 'Karnataka');
      formData.append('district', selectedDistrict?.name || 'Belagavi');
      formData.append('landmark', `${selectedDistrict?.name || ''}${selectedTaluk ? ' > ' + selectedTaluk.name : ''}${selectedGP ? ' > ' + selectedGP.name : ''}`);
      if (reportData.photoFile) {
        formData.append('evidence', reportData.photoFile);
      }
      const res = await complaintService.fileComplaint(formData);
      if (res.data?.trackingId) {
        finalTrackingId = res.data.trackingId;
      }
    } catch {
      // Fallback to local sync store if backend offline
    }

    const created = syncService.addCitizenComplaint({
      trackingId: finalTrackingId || undefined,
      title: subjectText,
      description: descText,
      projectId: p.id,
      location: `${selectedDistrict?.name || ''}${selectedTaluk ? ' > ' + selectedTaluk.name : ''}${selectedGP ? ' > ' + selectedGP.name : ''}`,
    });
    setReportSubmitting(false);
    setReportSuccess(finalTrackingId || created.trackingId);
  };

  // ============================================================================
  // STEP 1: SELECT DEPARTMENT
  // ============================================================================
  if (!selectedDept) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '960px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.35rem 0.9rem',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              marginBottom: '0.75rem',
            }}
          >
            <Building2 size={15} /> STEP 1 OF 4 • CHOOSE DEPARTMENT
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.4rem' }}>
            Which Government Work Do You Want to Check?
          </h1>
          <p style={{ color: '#475569', fontSize: '0.96rem', maxWidth: '600px', margin: '0 auto' }}>
            Hello <strong>{user?.name || 'Citizen'}</strong>! Tap any department below to see works, money spent, and photos in your area.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.15rem' }}>
          {AUTHORITY_DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              onClick={() => {
                setDepartmentId(dept.id);
                setDistrictId('');
                setTalukaId('');
                setGramPanchayatId('');
              }}
              className="card"
              style={{
                textAlign: 'left',
                padding: '1.35rem',
                borderTop: `4px solid ${dept.accent}`,
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ backgroundColor: dept.bg, color: dept.accent, fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.6rem', borderRadius: '0.35rem' }}>
                  {dept.shortName}
                </span>
                <ChevronRight size={18} color="#94a3b8" />
              </div>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.35rem' }}>
                {dept.name}
              </h3>
              <p style={{ fontSize: '0.86rem', color: '#64748b', margin: 0, lineHeight: 1.45 }}>
                {dept.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ============================================================================
  // STEP 2: SELECT DISTRICT
  // ============================================================================
  if (!selectedDistrict) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '920px' }}>
        <button
          onClick={() => setDepartmentId('')}
          className="btn btn-outline"
          style={{ marginBottom: '1.5rem', fontSize: '0.84rem' }}
        >
          <ArrowLeft size={15} /> Change Department ({selectedDept.shortName})
        </button>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: selectedDept.bg,
              color: selectedDept.accent,
              padding: '0.35rem 0.9rem',
              borderRadius: '9999px',
              fontSize: '0.78rem',
              fontWeight: 700,
              marginBottom: '0.75rem',
            }}
          >
            <MapPin size={15} /> STEP 2 OF 4 • CHOOSE YOUR DISTRICT
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.4rem' }}>
            Select Your District
          </h1>
          <p style={{ color: '#475569', fontSize: '0.95rem' }}>
            First see big district works (highways, flyovers, hospitals), then narrow down to your Taluka &amp; Gram Panchayat.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {JURISDICTION_HIERARCHY.map((dist) => (
            <button
              key={dist.id}
              onClick={() => {
                setDistrictId(dist.id);
                setTalukaId('');
                setGramPanchayatId('');
              }}
              className="card"
              style={{ textAlign: 'left', padding: '1.25rem', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <MapPin size={18} color="#0284c7" />
                <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>{dist.taluks.length} Talukas</span>
              </div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.25rem' }}>{dist.name}</h3>
              <p style={{ fontSize: '0.82rem', color: '#0284c7', fontWeight: 600, margin: 0 }}>See Works &rarr;</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN CITIZEN VIEW (BREADCRUMB + STEP 3 TALUKA + STEP 4 GRAM PANCHAYAT + CARDS)
  // ============================================================================
  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Clear Breadcrumb Header */}
      <div
        style={{
          backgroundColor: '#0f294a',
          color: '#ffffff',
          borderRadius: '0.85rem',
          padding: '1.25rem 1.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>
            <span>{selectedDept.shortName}</span>
            <ChevronRight size={14} />
            <span>{selectedDistrict.name}</span>
            {selectedTaluk && (
              <>
                <ChevronRight size={14} />
                <span>{selectedTaluk.name}</span>
              </>
            )}
            {selectedGP && (
              <>
                <ChevronRight size={14} />
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>{selectedGP.name}</span>
              </>
            )}
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
            {selectedGP
              ? `${selectedGP.name} — Local Village Works`
              : selectedTaluk
              ? `${selectedTaluk.name} Taluka — Local Works`
              : `${selectedDistrict.name} District — Major Works`}
          </h1>
        </div>

        <button
          onClick={() => setDepartmentId('')}
          style={{
            backgroundColor: 'rgba(255,255,255,0.14)',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.28)',
            borderRadius: '0.5rem',
            padding: '0.5rem 0.9rem',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Change Department
        </button>
      </div>

      {/* Step 3 & Step 4: Easy Location Narrow-Down */}
      <div className="card" style={{ padding: '1.15rem 1.35rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              Step 2: District
            </label>
            <select
              className="form-select"
              value={districtId}
              onChange={(e) => {
                setDistrictId(e.target.value);
                setTalukaId('');
                setGramPanchayatId('');
              }}
            >
              {JURISDICTION_HIERARCHY.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              Step 3: Choose Taluka (Optional)
            </label>
            <select
              className="form-select"
              value={talukaId}
              onChange={(e) => {
                setTalukaId(e.target.value);
                setGramPanchayatId('');
              }}
            >
              <option value="">All Talukas (Show Big District Works)</option>
              {selectedDistrict.taluks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              Step 4: Choose Gram Panchayat (Village)
            </label>
            <select
              className="form-select"
              disabled={!selectedTaluk}
              value={gramPanchayatId}
              onChange={(e) => setGramPanchayatId(e.target.value)}
            >
              <option value="">
                {selectedTaluk ? `All Villages in ${selectedTaluk.name}` : 'Pick a Taluka first'}
              </option>
              {selectedTaluk?.gramPanchayats.map((gp) => (
                <option key={gp.id} value={gp.id}>
                  {gp.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Spacious, Easy-to-Read Project Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {projects.map((p) => {
          const st = getSimpleStatus(p.status);
          const StatusIcon = st.icon;
          const spentPct = p.budgetLakhs > 0 ? Math.round((p.utilizedLakhs / p.budgetLakhs) * 100) : 0;
          const tenderLakhs = p.tenderLakhs ?? Math.round((p.budgetLakhs || 0) * 0.95 * 10) / 10;
          const remainingLakhs = p.remainingLakhs ?? Math.max(0, Math.round(((p.budgetLakhs || 0) - (p.utilizedLakhs || 0)) * 10) / 10);

          return (
            <div key={p.id} className="card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      backgroundColor: st.bg,
                      color: st.color,
                      padding: '0.3rem 0.7rem',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    <StatusIcon size={14} /> {st.label}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{p.id}</span>
                </div>

                <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.65rem', lineHeight: 1.35 }}>
                  {p.title}
                </h3>

                {/* Site Photo Preview */}
                {(() => {
                  const previewPhoto = (p.photos && p.photos[0]) || getDefaultPhotosForProject(p)[0];
                  return (
                    <div
                      onClick={() => setActiveModal({ type: 'photos', project: p })}
                      style={{
                        position: 'relative',
                        height: '145px',
                        borderRadius: '0.55rem',
                        overflow: 'hidden',
                        marginBottom: '0.8rem',
                        border: '1px solid #cbd5e1',
                        cursor: 'pointer',
                      }}
                    >
                      <img
                        src={previewPhoto.url}
                        alt={previewPhoto.caption}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          padding: '0.35rem 0.6rem',
                          background: 'linear-gradient(transparent, rgba(15, 23, 42, 0.82))',
                          color: '#ffffff',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span>📍 {previewPhoto.gps || 'Geotagged Site'}</span>
                        <span>📷 {p.photos?.length || 1} Photo(s)</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Financial Transparency & Progress Box */}
                <div style={{ backgroundColor: '#f8fafc', padding: '0.9rem', borderRadius: '0.6rem', border: '1px solid #e2e8f0', marginBottom: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: '#475569' }}>Fund Allocated:</span>
                    <strong style={{ color: '#0f294a' }}>{formatMoney(p.budgetLakhs)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: '#475569' }}>Tender / Contract Value:</span>
                    <strong style={{ color: '#6d28d9' }}>{formatMoney(tenderLakhs)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: '#475569' }}>Money Spent:</span>
                    <strong style={{ color: '#15803d' }}>{formatMoney(p.utilizedLakhs)} ({spentPct}%)</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '0.6rem', paddingBottom: '0.45rem', borderBottom: '1px dashed #cbd5e1' }}>
                    <span style={{ color: '#475569' }}>Remaining Balance:</span>
                    <strong style={{ color: '#b45309' }}>{formatMoney(remainingLakhs)}</strong>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '0.3rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Work Completed %</span>
                    <strong style={{ color: p.status === 'Delayed' ? '#dc2626' : '#0284c7' }}>{p.progress}%</strong>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.45rem' }}>
                    <div style={{ width: `${p.progress}%`, height: '100%', backgroundColor: p.status === 'Delayed' ? '#dc2626' : '#0284c7' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.73rem', color: '#64748b', flexWrap: 'wrap', gap: '0.25rem' }}>
                    <span>Approved: {p.sanctionDate || '2025-08-15'}</span>
                    <span>Start: {p.startDate || '2025-09-01'}</span>
                    <span>Target: <strong>{p.expectedCompletionDate || '2027-02-28'}</strong></span>
                    {p.actualCompletionDate && <span>Completed: <strong>{p.actualCompletionDate}</strong></span>}
                  </div>
                </div>

                <div style={{ fontSize: '0.88rem', color: '#334155', marginBottom: '0.7rem' }}>
                  <strong>Contractor Name:</strong> {p.contractor}
                </div>

                {(() => {
                  const mismatches = detectProjectDiscrepancies(p);
                  if (mismatches.length === 0) return null;
                  return (
                    <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '0.5rem', padding: '0.55rem 0.7rem', marginBottom: '0.85rem', fontSize: '0.78rem', color: '#991b1b' }}>
                      <strong><ShieldAlert size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Audit Alert ({mismatches.length}):</strong>{' '}
                      {mismatches[0].detail}
                    </div>
                  );
                })()}
              </div>

              {/* Clear Icon Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                <button
                  className="btn btn-outline"
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.6rem', justifyContent: 'center' }}
                  onClick={() => setActiveModal({ type: 'photos', project: p })}
                >
                  <Camera size={15} /> Geotagged Photos ({p.photos?.length || 1})
                </button>
                <button
                  className="btn btn-outline"
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.6rem', justifyContent: 'center' }}
                  onClick={() => setActiveModal({ type: 'certificates', project: p })}
                >
                  <CheckCircle2 size={15} /> Certificates
                </button>
                <button
                  className="btn btn-outline"
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.6rem', justifyContent: 'center' }}
                  onClick={() => setActiveModal({ type: 'bills', project: p })}
                >
                  <FileText size={15} /> Verified &amp; Material Bills
                </button>
                <button
                  className="btn btn-primary"
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.6rem', justifyContent: 'center', backgroundColor: '#dc2626', borderColor: '#dc2626' }}
                  onClick={() => openReportModal(p)}
                >
                  <AlertTriangle size={15} /> Report a Problem
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODALS FOR PHOTOS, BILLS, CONTRACTOR, AND 3-STEP REPORT A PROBLEM */}
      {activeModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div className="card" style={{ maxWidth: '500px', width: '100%', padding: '1.5rem', backgroundColor: '#ffffff', maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f294a', margin: 0 }}>
                {activeModal.type === 'photos' && 'Geotagged Site Progress Photos'}
                {activeModal.type === 'certificates' && 'Official Certificates & Sanction Orders'}
                {activeModal.type === 'bills' && 'Verified & Material Bills'}
                {activeModal.type === 'contractor' && 'Contractor & Tender Info'}
                {activeModal.type === 'report' && 'Report a Problem (3 Easy Steps)'}
              </h3>
              <button onClick={() => setActiveModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} color="#64748b" />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem' }}>
              <strong>{activeModal.project.title}</strong>
            </p>

            {/* VIEW PHOTOS */}
            {activeModal.type === 'photos' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {(activeModal.project.photos && activeModal.project.photos.length > 0
                  ? activeModal.project.photos
                  : getDefaultPhotosForProject(activeModal.project)
                ).map((ph) => (
                  <div key={ph.id} style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', overflow: 'hidden' }}>
                    <img src={ph.url} alt={ph.caption} style={{ width: '100%', height: '190px', objectFit: 'cover', backgroundColor: '#f8fafc' }} />
                    <div style={{ padding: '0.6rem 0.8rem', fontSize: '0.82rem', color: '#334155' }}>
                      <div><strong>{ph.caption}</strong></div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '0.15rem' }}>
                        {ph.gps ? `GPS: ${ph.gps} • ` : ''}Uploaded: {ph.uploadedAt}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* VIEW CERTIFICATES */}
            {activeModal.type === 'certificates' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e2e8f0', fontSize: '0.84rem' }}>
                  <strong>Sanction Order:</strong> {activeModal.project.sanctionOrder}<br />
                  <strong>Last Inspection:</strong> {activeModal.project.lastInspection}<br />
                  <strong>Audit Note:</strong> {activeModal.project.auditNotes}
                </div>
                {(activeModal.project.certificates || []).length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>No certificates available.</p>
                ) : (
                  (activeModal.project.certificates || []).map((cert) => (
                    <div
                      key={cert.id}
                      style={{
                        padding: '0.75rem 0.85rem',
                        border: '1px solid #bbf7d0',
                        backgroundColor: '#f0fdf4',
                        borderRadius: '0.5rem',
                        fontSize: '0.84rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                        <div style={{ fontWeight: 800, color: '#0f294a' }}>{cert.title}</div>
                        <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #86efac', padding: '0.15rem 0.45rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                          {cert.status || 'OFFICIALLY CERTIFIED'}
                        </span>
                      </div>
                      <div style={{ color: '#334155', fontSize: '0.76rem', marginTop: '0.25rem' }}>
                        {cert.certNo && <><strong>Cert No:</strong> <span style={{ fontFamily: 'monospace' }}>{cert.certNo}</span> • </>}
                        <strong>Date:</strong> {cert.uploadedAt}
                      </div>
                      <div style={{ color: '#475569', fontSize: '0.76rem', marginTop: '0.2rem' }}>{cert.note}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.72rem', color: '#15803d', fontWeight: 700 }}>
                          ✓ {cert.digitalSeal || 'NIC e-Sign Verified • Govt. of Karnataka'}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem' }}
                          onClick={() => setPreviewDoc({ doc: cert, project: activeModal.project })}
                        >
                          View Govt Certificate
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* VIEW VERIFIED & MATERIAL BILLS */}
            {activeModal.type === 'bills' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.45rem' }}>
                    Verified Financial Bills (Khajane-II Approved)
                  </h4>
                  {(activeModal.project.verifiedBills || []).length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>No verified bills uploaded yet.</p>
                  ) : (
                    (activeModal.project.verifiedBills || []).map((doc) => (
                      <div key={doc.id} style={{ padding: '0.7rem 0.85rem', border: '1px solid #bbf7d0', backgroundColor: '#f0fdf4', borderRadius: '0.5rem', fontSize: '0.83rem', marginBottom: '0.45rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div style={{ fontWeight: 800, color: '#15803d' }}>
                            {doc.title} {doc.amountLakhs ? `— ₹${doc.amountLakhs} Lakhs` : ''}
                          </div>
                          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#15803d', backgroundColor: '#dcfce7', border: '1px solid #86efac', padding: '0.15rem 0.45rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                            {doc.status || 'GOVT APPROVED'}
                          </span>
                        </div>
                        <div style={{ color: '#334155', fontSize: '0.76rem', marginTop: '0.2rem' }}>
                          {doc.billNo && <><strong>Bill No:</strong> <span style={{ fontFamily: 'monospace' }}>{doc.billNo}</span> • </>}
                          <strong>Date:</strong> {doc.uploadedAt}
                        </div>
                        <div style={{ color: '#475569', fontSize: '0.76rem', marginTop: '0.15rem' }}>{doc.note}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.72rem', color: '#047857', fontWeight: 700 }}>
                            ✓ {doc.digitalSeal || 'Khajane-II DDO Approved'}
                          </span>
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem' }}
                            onClick={() => setPreviewDoc({ doc, project: activeModal.project })}
                          >
                            View Govt Bill
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div>
                  <h4 style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.45rem' }}>
                    Material &amp; Requirement Bills (e-Procurement Verified)
                  </h4>
                  {(activeModal.project.materialBills || []).length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>No material bills uploaded yet.</p>
                  ) : (
                    (activeModal.project.materialBills || []).map((doc) => (
                      <div key={doc.id} style={{ padding: '0.7rem 0.85rem', border: '1px solid #bae6fd', backgroundColor: '#f8fafc', borderRadius: '0.5rem', fontSize: '0.83rem', marginBottom: '0.45rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div style={{ fontWeight: 800, color: '#0f294a' }}>
                            {doc.title} {doc.amountLakhs ? `— ₹${doc.amountLakhs} Lakhs` : ''}
                          </div>
                          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#0369a1', backgroundColor: '#e0f2fe', border: '1px solid #bae6fd', padding: '0.15rem 0.45rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                            {doc.status || 'VERIFIED'}
                          </span>
                        </div>
                        <div style={{ color: '#334155', fontSize: '0.76rem', marginTop: '0.2rem' }}>
                          {doc.billNo && <><strong>Voucher:</strong> <span style={{ fontFamily: 'monospace' }}>{doc.billNo}</span> • </>}
                          <strong>Date:</strong> {doc.uploadedAt}
                        </div>
                        <div style={{ color: '#64748b', fontSize: '0.76rem', marginTop: '0.15rem' }}>{doc.note}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.45rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.72rem', color: '#0369a1', fontWeight: 700 }}>
                            ✓ {doc.digitalSeal || 'e-Procurement Quality Cleared'}
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ fontSize: '0.72rem', padding: '0.25rem 0.6rem' }}
                            onClick={() => setPreviewDoc({ doc, project: activeModal.project })}
                          >
                            View Material Bill
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* CONTRACTOR & TENDER INFO */}
            {activeModal.type === 'contractor' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', color: '#334155' }}>
                <div><strong>Contractor Name:</strong> {activeModal.project.contractor}</div>
                <div><strong>Sanction Order No:</strong> {activeModal.project.sanctionOrder}</div>
                <div><strong>Total Money Approved:</strong> {formatMoney(activeModal.project.budgetLakhs)}</div>
                <div><strong>Tender / Contract Amount:</strong> {formatMoney(activeModal.project.tenderLakhs ?? activeModal.project.budgetLakhs)}</div>
                <div><strong>Money Spent So Far:</strong> {formatMoney(activeModal.project.utilizedLakhs)}</div>
                <div><strong>Remaining Balance:</strong> {formatMoney(activeModal.project.remainingLakhs ?? Math.max(0, (activeModal.project.budgetLakhs || 0) - (activeModal.project.utilizedLakhs || 0)))}</div>
              </div>
            )}

            {/* 3-STEP REPORT A PROBLEM */}
            {activeModal.type === 'report' && (
              reportSuccess ? (
                <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                  <CheckCircle2 size={44} color="#15803d" style={{ margin: '0 auto 0.75rem' }} />
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.35rem' }}>
                    Problem Reported Successfully!
                  </h4>
                  <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: '1rem' }}>
                    Your Tracking Number: <strong>{reportSuccess}</strong><br />
                    Saved to the portal registry. Both the Department Officer and Track Complaint page can view it immediately.
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link to={`/track-complaint?id=${reportSuccess}`} className="btn btn-primary">
                      Track Complaint Now
                    </Link>
                    <button className="btn btn-outline" onClick={() => setActiveModal(null)}>Done</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitReport}>
                  {reportStep === 1 && (
                    <div>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.75rem' }}>
                        Step 1: Tap the problem you see
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1rem' }}>
                        {ISSUE_TYPES.map((iss) => {
                          const Icon = iss.icon;
                          const selected = reportData.issueType === iss.id;
                          return (
                            <button
                              type="button"
                              key={iss.id}
                              onClick={() => setReportData({ ...reportData, issueType: iss.id })}
                              style={{
                                padding: '0.75rem',
                                borderRadius: '0.5rem',
                                border: selected ? `2px solid ${iss.color}` : '1px solid #e2e8f0',
                                backgroundColor: selected ? iss.bg : '#ffffff',
                                cursor: 'pointer',
                                textAlign: 'left',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                color: '#0f294a',
                              }}
                            >
                              <Icon size={18} color={iss.color} /> {iss.label}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        disabled={!reportData.issueType}
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => setReportStep(2)}
                      >
                        Next: Add Photo &amp; Location &rarr;
                      </button>
                    </div>
                  )}

                  {reportStep === 2 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f294a', margin: 0 }}>
                        Step 2: Add Photo &amp; Location
                      </p>
                      <div style={{ padding: '0.65rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.5rem', fontSize: '0.82rem', color: '#15803d' }}>
                        <MapPin size={14} style={{ display: 'inline', marginRight: '0.3rem' }} />
                        Auto Location: <strong>{selectedDistrict?.name}{selectedTaluk ? ` > ${selectedTaluk.name}` : ''}{selectedGP ? ` > ${selectedGP.name}` : ''}</strong>
                      </div>
                      <label className="btn btn-outline" style={{ justifyContent: 'center', cursor: 'pointer' }}>
                        <Upload size={16} /> {reportData.photoName || 'Take / Upload Photo (Optional)'}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            setReportData({ ...reportData, photoName: file?.name || '', photoFile: file });
                          }}
                        />
                      </label>
                      <textarea
                        rows="3"
                        className="form-textarea"
                        placeholder="Write a short note (optional)..."
                        value={reportData.note}
                        onChange={(e) => setReportData({ ...reportData, note: e.target.value })}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="button" className="btn btn-outline" onClick={() => setReportStep(1)}>Back</button>
                        <button type="submit" disabled={reportSubmitting} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                          {reportSubmitting ? 'Submitting...' : 'Step 3: Submit Problem'}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )
            )}
          </div>
        </div>
      )}
      <GovDocPreviewModal
        doc={previewDoc?.doc}
        project={previewDoc?.project}
        onClose={() => setPreviewDoc(null)}
      />
    </div>
  );
};

export default VotingCitizenDashboard;
