import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  AlertCircle,
  PlusCircle,
  CheckCircle,
  Building2,
  IndianRupee,
  MapPin,
  ChevronRight,
  Layers,
  FileText,
  Wrench,
  AlertTriangle,
  ClipboardCheck,
  RefreshCw,
  ArrowLeft,
  X,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { syncService } from '../../services/syncService';
import { dummyComplaints } from '../../data/dummyData';
import {
  AUTHORITY_DEPARTMENTS,
  JURISDICTION_HIERARCHY,
  getProjectsForJurisdiction,
} from '../../data/authorityHierarchy';
import Badge from '../../components/common/Badge';

const AdminDashboard = () => {
  const { user, authorityWorkspace, updateAuthorityWorkspace } = useAuth();
  const [activeTab, setActiveTab] = useState('projects');
  const [complaints, setComplaints] = useState(dummyComplaints);

  // Sync tick for real-time Authority <-> Citizen updates
  const [syncTick, setSyncTick] = useState(0);
  const [actionModal, setActionModal] = useState(null); // { type: 'progress' | 'material_bill' | 'verified_bill' | 'certificate' | 'photo' | 'audit', project }
  const [modalInput, setModalInput] = useState({
    progress: 0,
    note: '',
    amountLakhs: '',
    photoCaption: '',
    gps: '15.8497° N, 74.4977° E',
    certType: 'Quality Inspection Certificate',
    billTitle: '',
  });

  // New Project State
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    sanctionedBudget: '',
    sanctionOrderNo: '',
    contractor: '',
  });

  // Complaint resolution modal / form
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    status: 'Resolved',
    actionTaken: '',
    rectificationPhoto: '',
    clearanceCertificate: '',
  });

  useEffect(() => {
    const loadComplaints = async () => {
      const synced = syncService.getSyncedComplaints();
      try {
        const compRes = await complaintService.getAll().catch(() => ({ data: [] }));
        if (compRes.data && compRes.data.length > 0) setComplaints([...synced, ...compRes.data]);
        else setComplaints([...synced, ...dummyComplaints]);
      } catch {
        setComplaints([...synced, ...dummyComplaints]);
      }
    };
    loadComplaints();
    const onSync = () => {
      setSyncTick((t) => t + 1);
      loadComplaints();
    };
    window.addEventListener('mahitsetu-sync', onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener('mahitsetu-sync', onSync);
      window.removeEventListener('storage', onSync);
    };
  }, []);

  const selectedDept = useMemo(
    () => AUTHORITY_DEPARTMENTS.find((d) => d.id === authorityWorkspace.departmentId) || null,
    [authorityWorkspace.departmentId]
  );

  const selectedDistrict = useMemo(
    () => JURISDICTION_HIERARCHY.find((d) => d.id === authorityWorkspace.districtId) || null,
    [authorityWorkspace.districtId]
  );

  const selectedTaluk = useMemo(
    () => selectedDistrict?.taluks.find((t) => t.id === authorityWorkspace.talukaId) || null,
    [selectedDistrict, authorityWorkspace.talukaId]
  );

  const selectedGP = useMemo(
    () => selectedTaluk?.gramPanchayats.find((g) => g.id === authorityWorkspace.gramPanchayatId) || null,
    [selectedTaluk, authorityWorkspace.gramPanchayatId]
  );

  // Current level determination
  const currentLevel = selectedGP
    ? 'gram_panchayat'
    : selectedTaluk
    ? 'taluka'
    : selectedDistrict
    ? 'district'
    : null;

  const projects = useMemo(() => {
    if (!selectedDept || !selectedDistrict) return [];
    return syncService.getSyncedProjectsForJurisdiction({
      departmentId: selectedDept.id,
      districtId: selectedDistrict.id,
      talukaId: selectedTaluk?.id || '',
      gramPanchayatId: selectedGP?.id || '',
    });
  }, [selectedDept, selectedDistrict, selectedTaluk, selectedGP, syncTick]);

  const stats = useMemo(() => {
    const totalBudget = projects.reduce((acc, p) => acc + (p.budgetLakhs || 0), 0);
    const totalUtilized = projects.reduce((acc, p) => acc + (p.utilizedLakhs || 0), 0);
    const totalGrievances = projects.reduce((acc, p) => acc + (p.grievancesCount || 0), 0);
    const flaggedCount = projects.filter((p) => p.discrepancyFlag).length;
    return {
      count: projects.length,
      totalBudget,
      totalUtilized,
      utilizationPct: totalBudget > 0 ? Math.round((totalUtilized / totalBudget) * 100) : 0,
      totalGrievances,
      flaggedCount,
    };
  }, [projects]);

  const formatBudget = (lakhs) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
    return `₹${lakhs.toFixed(1)} Lakhs`;
  };

  const openActionModal = (type, project) => {
    setActionModal({ type, project });
    setModalInput({
      progress: project.progress || 0,
      note: project.auditNotes || '',
      amountLakhs: '',
      photoCaption: '',
      gps: '15.8497° N, 74.4977° E',
      certType: 'Quality Inspection Certificate',
      billTitle: '',
    });
  };

  const handleSaveActionModal = (e) => {
    e.preventDefault();
    if (!actionModal) return;
    const { type, project } = actionModal;

    if (type === 'progress') {
      const nextProg = Math.min(100, Math.max(0, Number(modalInput.progress)));
      syncService.updateProject(project.id, {
        progress: nextProg,
        status: nextProg === 100 ? 'Completed' : 'In Progress',
        auditNotes: modalInput.note || project.auditNotes,
      });
    } else if (type === 'material_bill') {
      const addLakhs = Number(modalInput.amountLakhs) || 0;
      syncService.addMaterialBill(project.id, {
        title: modalInput.billTitle || `Material & Requirement Bill (₹${addLakhs} Lakhs)`,
        amountLakhs: addLakhs,
        note: modalInput.note || 'Raw materials / equipment requirement bill',
      });
    } else if (type === 'verified_bill') {
      const addLakhs = Number(modalInput.amountLakhs) || 0;
      syncService.updateProject(project.id, {
        utilizedLakhs: Math.min(project.budgetLakhs, (project.utilizedLakhs || 0) + addLakhs),
        auditNotes: modalInput.note || `Verified Financial Bill of ₹${addLakhs} Lakhs approved.`,
      });
      syncService.addVerifiedBill(project.id, {
        title: modalInput.billTitle || `Verified Payment Voucher (₹${addLakhs} Lakhs)`,
        amountLakhs: addLakhs,
        note: modalInput.note || 'Audited & approved by Authority',
      });
    } else if (type === 'certificate') {
      syncService.addCertificate(project.id, {
        title: modalInput.certType,
        note: modalInput.note || 'Official certificate issued & published',
      });
    } else if (type === 'photo') {
      syncService.addSitePhoto(project.id, {
        caption: modalInput.photoCaption || 'Work-done geotagged site photo',
        gps: modalInput.gps || '15.8497° N, 74.4977° E',
        url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
      });
    } else if (type === 'audit') {
      syncService.updateProject(project.id, {
        lastInspection: new Date().toISOString().split('T')[0],
        auditNotes: modalInput.note || project.auditNotes,
      });
    }
    setActionModal(null);
  };

  const handleUpdateComplaintStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    syncService.resolveComplaint(selectedComplaint._id, {
      status: statusUpdate.status,
      actionTaken: statusUpdate.actionTaken,
      rectificationPhoto: statusUpdate.rectificationPhoto || 'rectification-work-done.jpg',
      clearanceCertificate: statusUpdate.clearanceCertificate || 'Verified Clearance Certificate',
    });
    setComplaints((prev) =>
      prev.map((c) =>
        c._id === selectedComplaint._id
          ? {
              ...c,
              status: statusUpdate.status,
              actionTaken: statusUpdate.actionTaken,
              rectificationPhoto: statusUpdate.rectificationPhoto || 'rectification-work-done.jpg',
              clearanceCertificate: statusUpdate.clearanceCertificate || 'Verified Clearance Certificate',
            }
          : c
      )
    );
    setSelectedComplaint(null);
  };

  // ============================================================================
  // ONBOARDING STEP 1: DEPARTMENT SELECTION
  // ============================================================================
  if (!selectedDept) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '980px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              marginBottom: '0.75rem',
            }}
          >
            <Shield size={14} /> AUTHORITY WORKSPACE ONBOARDING • STEP 1 OF 2
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.4rem' }}>
            Select Your Government Department
          </h1>
          <p style={{ color: '#475569', fontSize: '0.95rem', maxWidth: '620px', margin: '0 auto' }}>
            Welcome, <strong>{user?.name || 'Authority Officer'}</strong>. Choose the department you are supervising to load its jurisdiction hierarchy and sanctioned works.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {AUTHORITY_DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              onClick={() =>
                updateAuthorityWorkspace({
                  departmentId: dept.id,
                  districtId: '',
                  talukaId: '',
                  gramPanchayatId: '',
                })
              }
              style={{
                textAlign: 'left',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderTop: `4px solid ${dept.accent}`,
                borderRadius: '0.75rem',
                padding: '1.35rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15, 41, 74, 0.05)',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <span
                  style={{
                    backgroundColor: dept.bg,
                    color: dept.accent,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.55rem',
                    borderRadius: '0.35rem',
                  }}
                >
                  {dept.code}
                </span>
                <ChevronRight size={18} color="#94a3b8" />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.4rem' }}>
                {dept.name}
              </h3>
              <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.45, margin: 0 }}>
                {dept.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ============================================================================
  // ONBOARDING STEP 2: DISTRICT SELECTION
  // ============================================================================
  if (!selectedDistrict) {
    return (
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem', maxWidth: '920px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={() => updateAuthorityWorkspace({ departmentId: '' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: 'none',
              border: '1px solid #cbd5e1',
              borderRadius: '0.5rem',
              padding: '0.4rem 0.75rem',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={14} /> Change Department ({selectedDept.shortName})
          </button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: selectedDept.bg,
              color: selectedDept.accent,
              padding: '0.35rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              marginBottom: '0.75rem',
            }}
          >
            <MapPin size={14} /> {selectedDept.name} • STEP 2 OF 2
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.4rem' }}>
            Select District Jurisdiction
          </h1>
          <p style={{ color: '#475569', fontSize: '0.94rem', maxWidth: '600px', margin: '0 auto' }}>
            Start at the District level to inspect major infrastructure works, then drill down to Taluka and Gram Panchayat for local works.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {JURISDICTION_HIERARCHY.map((dist) => (
            <button
              key={dist.id}
              onClick={() =>
                updateAuthorityWorkspace({
                  districtId: dist.id,
                  talukaId: '',
                  gramPanchayatId: '',
                })
              }
              style={{
                textAlign: 'left',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '0.75rem',
                padding: '1.25rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15, 41, 74, 0.05)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <MapPin size={18} color="#0284c7" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>
                  {dist.taluks.length} Talukas
                </span>
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.25rem' }}>
                {dist.name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                View District Major Works &rarr;
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN AUTHORITY WORKSPACE (CASCADING JURISDICTION + LEVEL-BASED PROJECTS)
  // ============================================================================
  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Authority Workspace Header */}
      <div
        style={{
          backgroundColor: '#0f294a',
          color: '#ffffff',
          borderRadius: '0.85rem',
          padding: '1.35rem 1.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <span
              style={{
                backgroundColor: selectedDept.bg,
                color: selectedDept.accent,
                padding: '0.2rem 0.65rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {selectedDept.name}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
              Officer: {user?.name || 'Authority Officer'} ({user?.designation || 'Executive Engineer'})
            </span>
          </div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
            Authority Supervision &amp; Audit Workspace
          </h1>
        </div>

        <button
          onClick={() =>
            updateAuthorityWorkspace({ departmentId: '', districtId: '', talukaId: '', gramPanchayatId: '' })
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'rgba(255,255,255,0.12)',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.25)',
            borderRadius: '0.5rem',
            padding: '0.5rem 0.9rem',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={14} /> Change Department
        </button>
      </div>

      {/* Step-by-Step Cascading Jurisdiction Selector */}
      <div
        className="card"
        style={{
          padding: '1.15rem 1.35rem',
          marginBottom: '1.5rem',
          backgroundColor: '#ffffff',
          border: '1px solid #e2e8f0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.85rem', fontSize: '0.82rem', fontWeight: 700, color: '#0f294a' }}>
          <Layers size={16} color="#0284c7" />
          CASCADING JURISDICTION SELECTOR (DISTRICT &rarr; TALUKA &rarr; GRAM PANCHAYAT)
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
          {/* 1. District */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              1. District (Major Works)
            </label>
            <select
              className="form-select"
              value={authorityWorkspace.districtId}
              onChange={(e) =>
                updateAuthorityWorkspace({
                  districtId: e.target.value,
                  talukaId: '',
                  gramPanchayatId: '',
                })
              }
            >
              {JURISDICTION_HIERARCHY.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Taluka */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              2. Taluka (Drill Down)
            </label>
            <select
              className="form-select"
              value={authorityWorkspace.talukaId}
              onChange={(e) =>
                updateAuthorityWorkspace({
                  talukaId: e.target.value,
                  gramPanchayatId: '',
                })
              }
            >
              <option value="">All Talukas (District Major View)</option>
              {selectedDistrict.taluks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Gram Panchayat */}
          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
              3. Gram Panchayat (Local / Micro)
            </label>
            <select
              className="form-select"
              disabled={!selectedTaluk}
              value={authorityWorkspace.gramPanchayatId}
              onChange={(e) =>
                updateAuthorityWorkspace({
                  gramPanchayatId: e.target.value,
                })
              }
            >
              <option value="">
                {selectedTaluk ? `All Gram Panchayats in ${selectedTaluk.name}` : 'Select a Taluka first'}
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

      {/* Dynamic Level-Based Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Active Works ({currentLevel === 'district' ? 'Major' : 'Local/Micro'})</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f294a', marginTop: '0.2rem' }}>{stats.count}</div>
        </div>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Sanctioned Budget</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0284c7', marginTop: '0.2rem' }}>{formatBudget(stats.totalBudget)}</div>
        </div>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Fund Utilization</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#15803d', marginTop: '0.2rem' }}>
            {stats.utilizationPct}% <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>({formatBudget(stats.totalUtilized)})</span>
          </div>
        </div>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Grievances / Flagged</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stats.flaggedCount > 0 ? '#dc2626' : '#0f294a', marginTop: '0.2rem' }}>
            {stats.totalGrievances} <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#dc2626' }}>({stats.flaggedCount} flagged)</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid #e2e8f0', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('projects')}
          style={{
            padding: '0.7rem 1.2rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            color: activeTab === 'projects' ? '#0284c7' : '#64748b',
            borderBottom: activeTab === 'projects' ? '2px solid #0284c7' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
          }}
        >
          Jurisdiction Projects ({projects.length})
        </button>
        <button
          onClick={() => setActiveTab('complaints')}
          style={{
            padding: '0.7rem 1.2rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            color: activeTab === 'complaints' ? '#0284c7' : '#64748b',
            borderBottom: activeTab === 'complaints' ? '2px solid #0284c7' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
          }}
        >
          Citizen Grievances ({complaints.length})
        </button>
        <button
          onClick={() => setActiveTab('create')}
          style={{
            padding: '0.7rem 1.2rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.9rem',
            color: activeTab === 'create' ? '#0284c7' : '#64748b',
            borderBottom: activeTab === 'create' ? '2px solid #0284c7' : '2px solid transparent',
            marginBottom: '-2px',
            cursor: 'pointer',
          }}
        >
          + Sanction New Work
        </button>
      </div>

      {/* TAB 1: LEVEL-BASED PROJECTS */}
      {activeTab === 'projects' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  backgroundColor: currentLevel === 'district' ? '#dbeafe' : '#dcfce7',
                  color: currentLevel === 'district' ? '#1d4ed8' : '#15803d',
                  padding: '0.25rem 0.65rem',
                  borderRadius: '0.35rem',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                }}
              >
                {currentLevel === 'district'
                  ? 'DISTRICT LEVEL — MAJOR INFRASTRUCTURE'
                  : currentLevel === 'taluka'
                  ? `TALUKA LEVEL (${selectedTaluk.name.toUpperCase()}) — LOCAL WORKS`
                  : `GRAM PANCHAYAT (${selectedGP.name.toUpperCase()}) — MICRO WORKS`}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
            {projects.map((p) => {
              const utilPct = p.budgetLakhs > 0 ? Math.round((p.utilizedLakhs / p.budgetLakhs) * 100) : 0;
              return (
                <div key={p.id} className="card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>{p.id} • {p.sanctionOrder}</span>
                      <Badge status={p.status} />
                    </div>

                    <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.5rem', lineHeight: 1.35 }}>
                      {p.title}
                    </h3>

                    <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.75rem' }}>
                      <strong>Contractor:</strong> {p.contractor}
                    </div>

                    {/* Budget & Utilization */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '0.85rem', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                        <span style={{ color: '#475569' }}>Budget: <strong>{formatBudget(p.budgetLakhs)}</strong></span>
                        <span style={{ color: '#15803d', fontWeight: 700 }}>Utilized: {formatBudget(p.utilizedLakhs)} ({utilPct}%)</span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.5rem' }}>
                        <div style={{ width: `${utilPct}%`, height: '100%', backgroundColor: '#0284c7' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#64748b' }}>
                        <span>Physical Progress: <strong>{p.progress}%</strong></span>
                        <span>Last Inspected: {p.lastInspection}</span>
                      </div>
                    </div>

                    {p.discrepancyFlag && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          backgroundColor: '#fef2f2',
                          color: '#b91c1c',
                          padding: '0.45rem 0.65rem',
                          borderRadius: '0.4rem',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          marginBottom: '0.75rem',
                        }}
                      >
                        <AlertTriangle size={14} /> Discrepancy Flagged: {p.auditNotes}
                      </div>
                    )}
                  </div>

                  {/* Full Authority Upload & Audit Actions */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                    <button className="btn btn-primary" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('photo', p)}>
                      Geotagged Photo
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('certificate', p)}>
                      Certificate
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('material_bill', p)}>
                      Material Bill
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('verified_bill', p)}>
                      Verified Bill
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('progress', p)}>
                      Update Progress
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('audit', p)}>
                      Audit Log ({p.grievancesCount})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CITIZEN GRIEVANCES */}
      {activeTab === 'complaints' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {complaints.map((c) => (
            <div key={c._id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0284c7' }}>{c.trackingId}</span>
                  <Badge status={c.status} />
                </div>
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.25rem' }}>{c.title}</h4>
                <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>{c.description}</p>
              </div>
              <button className="btn btn-primary" style={{ fontSize: '0.82rem' }} onClick={() => setSelectedComplaint(c)}>
                Review &amp; Update
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: SANCTION NEW WORK */}
      {activeTab === 'create' && (
        <div className="card" style={{ maxWidth: '680px', padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f294a', marginBottom: '1rem' }}>
            Sanction New Work ({selectedDept.shortName} — {selectedGP?.name || selectedTaluk?.name || selectedDistrict.name})
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              syncService.addCustomProject({
                title: newProject.title,
                department: selectedDept.id,
                districtId: selectedDistrict.id,
                talukaId: selectedTaluk?.id || undefined,
                gramPanchayatId: selectedGP?.id || undefined,
                level: selectedGP ? 'gram_panchayat' : selectedTaluk ? 'taluka' : 'district',
                scale: selectedGP || selectedTaluk ? 'Local / Micro Work' : 'Major Infrastructure',
                budgetLakhs: Number(newProject.sanctionedBudget) || 25,
                sanctionOrder: newProject.sanctionOrderNo,
                contractor: newProject.contractor,
              });
              setNewProject({ title: '', description: '', sanctionedBudget: '', sanctionOrderNo: '', contractor: '' });
              setActiveTab('projects');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div>
              <label className="form-label">Project / Work Title</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g., Village CC Road & Drainage Construction"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Sanctioned Budget (₹ Lakhs)</label>
                <input
                  type="number"
                  required
                  className="form-input"
                  placeholder="45"
                  value={newProject.sanctionedBudget}
                  onChange={(e) => setNewProject({ ...newProject, sanctionedBudget: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Sanction Order No.</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="GO/PWD/2026-102"
                  value={newProject.sanctionOrderNo}
                  onChange={(e) => setNewProject({ ...newProject, sanctionOrderNo: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="form-label">Assigned Contractor</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="Contractor / Agency Name"
                value={newProject.contractor}
                onChange={(e) => setNewProject({ ...newProject, contractor: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              <PlusCircle size={16} /> Sanction &amp; Publish Work
            </button>
          </form>
        </div>
      )}

      {/* ACTION MODAL (Progress / Bill / Audit) */}
      {actionModal && (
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
          <div className="card" style={{ maxWidth: '460px', width: '100%', padding: '1.5rem', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f294a', margin: 0 }}>
                {actionModal.type === 'progress'
                  ? 'Update Physical Progress'
                  : actionModal.type === 'material_bill'
                  ? 'Upload Material & Requirement Bill'
                  : actionModal.type === 'verified_bill'
                  ? 'Upload Verified Financial Bill'
                  : actionModal.type === 'certificate'
                  ? 'Upload Official Certificate'
                  : actionModal.type === 'photo'
                  ? 'Upload Work-Done & Geotagged Photo'
                  : 'Inspection & Audit Log'}
              </h3>
              <button onClick={() => setActionModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748b" />
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '1rem' }}>
              <strong>{actionModal.project.title}</strong>
            </p>
            <form onSubmit={handleSaveActionModal} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {actionModal.type === 'progress' && (
                <div>
                  <label className="form-label">Completion Percentage (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="form-input"
                    value={modalInput.progress}
                    onChange={(e) => setModalInput({ ...modalInput, progress: e.target.value })}
                  />
                </div>
              )}
              {(actionModal.type === 'material_bill' || actionModal.type === 'verified_bill') && (
                <>
                  <div>
                    <label className="form-label">Bill / Voucher Title</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={actionModal.type === 'material_bill' ? 'e.g., Cement & Steel Requirement Bill' : 'e.g., 3rd RA Verified Payment Voucher'}
                      value={modalInput.billTitle}
                      onChange={(e) => setModalInput({ ...modalInput, billTitle: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Bill Amount (₹ Lakhs)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      className="form-input"
                      placeholder="e.g., 12.5"
                      value={modalInput.amountLakhs}
                      onChange={(e) => setModalInput({ ...modalInput, amountLakhs: e.target.value })}
                    />
                  </div>
                </>
              )}
              {actionModal.type === 'certificate' && (
                <div>
                  <label className="form-label">Certificate Type</label>
                  <select
                    className="form-select"
                    value={modalInput.certType}
                    onChange={(e) => setModalInput({ ...modalInput, certType: e.target.value })}
                  >
                    <option value="Sanction Order">Sanction Order</option>
                    <option value="Quality Inspection Certificate">Quality Inspection Certificate</option>
                    <option value="Work Completion Certificate">Work Completion Certificate</option>
                  </select>
                </div>
              )}
              {actionModal.type === 'photo' && (
                <>
                  <div>
                    <label className="form-label">Photo Caption</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g., Road concreting completed at Ward 4"
                      value={modalInput.photoCaption}
                      onChange={(e) => setModalInput({ ...modalInput, photoCaption: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">GPS Coordinates / Location Tag</label>
                    <input
                      type="text"
                      className="form-input"
                      value={modalInput.gps}
                      onChange={(e) => setModalInput({ ...modalInput, gps: e.target.value })}
                    />
                  </div>
                </>
              )}
              <div>
                <label className="form-label">Inspection / Audit Note</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  value={modalInput.note}
                  onChange={(e) => setModalInput({ ...modalInput, note: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setActionModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMPLAINT REVIEW MODAL */}
      {selectedComplaint && (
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
          <div className="card" style={{ maxWidth: '460px', width: '100%', padding: '1.5rem', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.75rem' }}>
              Update Grievance: {selectedComplaint.trackingId}
            </h3>
            <form onSubmit={handleUpdateComplaintStatus} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label className="form-label">New Status</label>
                <select
                  className="form-select"
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                >
                  <option value="Site Inspection Scheduled">Site Inspection Scheduled</option>
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label className="form-label">Action Taken / Remarks</label>
                <textarea
                  rows="2"
                  className="form-textarea"
                  value={statusUpdate.actionTaken}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, actionTaken: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Attach Work Done / Rectification Photo</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., rectification-site-photo.jpg"
                  value={statusUpdate.rectificationPhoto}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, rectificationPhoto: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Attach Verified Clearance Certificate</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g., Clearance-Cert-2026-09.pdf"
                  value={statusUpdate.clearanceCertificate}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, clearanceCertificate: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setSelectedComplaint(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Update Grievance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
