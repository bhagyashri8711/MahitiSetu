import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Pencil,
  Trash2,
} from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { fundService } from '../../services/fundService';
import { syncService } from '../../services/syncService';
import { detectProjectDiscrepancies } from '../../utils/discrepancyDetector';
import { dummyComplaints } from '../../data/dummyData';
import {
  AUTHORITY_DEPARTMENTS,
  JURISDICTION_HIERARCHY,
  resolveUserDepartmentId,
  DEPT_SITE_PHOTOS,
} from '../../data/authorityHierarchy';
import Badge from '../../components/common/Badge';
import GovDocPreviewModal from '../../components/common/GovDocPreviewModal';

const AdminDashboard = () => {
  const { user, authorityWorkspace, updateAuthorityWorkspace } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'complaints' ? 'complaints' : 'projects';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [complaints, setComplaints] = useState(dummyComplaints);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  useEffect(() => {
    const urlTab = searchParams.get('tab');
    if (urlTab === 'complaints') {
      setActiveTab('complaints');
    } else if (urlTab === 'projects') {
      setActiveTab('projects');
    }
  }, [searchParams]);

  // Sync tick for real-time Authority <-> Citizen updates
  const [syncTick, setSyncTick] = useState(0);
  const [actionModal, setActionModal] = useState(null); // { type: 'progress' | 'material_bill' | 'verified_bill' | 'certificate' | 'photo' | 'audit', project }
  const [modalInput, setModalInput] = useState({
    progress: 0,
    note: '',
    amountLakhs: '',
    photoCaption: '',
    photoUrl: '',
    gps: '15.8497° N, 74.4977° E',
    certType: 'Quality Inspection Certificate',
    docFileName: '',
    billTitle: '',
    title: '',
    contractor: '',
    sanctionOrder: '',
    budgetLakhs: '',
    tenderLakhs: '',
    utilizedLakhs: '',
    sanctionDate: '',
    startDate: '',
    expectedCompletionDate: '',
    status: 'In Progress',
  });
  const [editingItem, setEditingItem] = useState(null); // { listField, id, title, note }
  const [previewDoc, setPreviewDoc] = useState(null);

  // New Project State
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    sanctionedBudget: '',
    tenderAmount: '',
    sanctionOrderNo: '',
    contractor: '',
    sanctionDate: '2025-08-15',
    startDate: '2025-09-01',
    expectedCompletionDate: '2027-02-28',
    targetDistrictId: 'belagavi',
    targetTalukaId: '',
  });
  const [projectSearch, setProjectSearch] = useState('');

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

  useEffect(() => {
    if (activeTab === 'audit_logs') {
      setLoadingLogs(true);
      fundService
        .getAuditLogs(40)
        .then((res) => {
          if (Array.isArray(res.data)) setAuditLogs(res.data);
        })
        .catch(() => setAuditLogs([]))
        .finally(() => setLoadingLogs(false));
    }
  }, [activeTab]);

  const isDepartmentOfficial = user?.role === 'official';
  const lockedUserDeptId = useMemo(() => resolveUserDepartmentId(user), [user]);
  const effectiveDeptId = isDepartmentOfficial
    ? lockedUserDeptId || authorityWorkspace.departmentId || 'PWD'
    : authorityWorkspace.departmentId;

  const selectedDept = useMemo(
    () => AUTHORITY_DEPARTMENTS.find((d) => d.id === effectiveDeptId) || null,
    [effectiveDeptId]
  );

  const effectiveDistrictId = authorityWorkspace.districtId || 'ALL';
  const isAllDistricts = effectiveDistrictId === 'ALL';

  const selectedDistrict = useMemo(
    () => (!isAllDistricts ? JURISDICTION_HIERARCHY.find((d) => d.id === effectiveDistrictId) || null : null),
    [effectiveDistrictId, isAllDistricts]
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
  const currentLevel = isAllDistricts
    ? 'statewide'
    : selectedGP
      ? 'gram_panchayat'
      : selectedTaluk
        ? 'taluka'
        : 'district';

  const projects = useMemo(() => {
    if (!selectedDept) return [];
    const list = syncService.getSyncedProjectsForJurisdiction({
      departmentId: selectedDept.id,
      districtId: effectiveDistrictId,
      talukaId: selectedTaluk?.id || '',
      gramPanchayatId: selectedGP?.id || '',
    });
    if (!projectSearch.trim()) return list;
    const q = projectSearch.toLowerCase();
    return list.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.districtName?.toLowerCase().includes(q) ||
        p.sanctionOrder?.toLowerCase().includes(q) ||
        p.contractor?.toLowerCase().includes(q) ||
        p.id?.toLowerCase().includes(q)
    );
  }, [selectedDept, effectiveDistrictId, selectedTaluk, selectedGP, syncTick, projectSearch]);

  const deptComplaints = useMemo(() => {
    if (!selectedDept) return complaints;
    return complaints.filter((c) => {
      const cDept = resolveUserDepartmentId({
        department: c.department || c.project?.department,
      });
      return !cDept || cDept === selectedDept.id;
    });
  }, [complaints, selectedDept]);

  const stats = useMemo(() => {
    const totalBudget = projects.reduce((acc, p) => acc + (p.budgetLakhs || 0), 0);
    const totalTender = projects.reduce((acc, p) => acc + (p.tenderLakhs ?? p.budgetLakhs ?? 0), 0);
    const totalUtilized = projects.reduce((acc, p) => acc + (p.utilizedLakhs || 0), 0);
    const totalRemaining = Math.max(0, totalBudget - totalUtilized);
    const totalGrievances = projects.reduce((acc, p) => acc + (p.grievancesCount || 0), 0);
    const flaggedCount = projects.filter(
      (p) => p.discrepancyFlag || detectProjectDiscrepancies(p).length > 0
    ).length;
    return {
      count: projects.length,
      totalBudget,
      totalTender,
      totalUtilized,
      totalRemaining,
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
    setEditingItem(null);
    setModalInput({
      progress: project.progress || 0,
      note: project.auditNotes || '',
      amountLakhs: '',
      photoCaption: '',
      photoUrl: '',
      gps: '15.8497° N, 74.4977° E',
      certType: 'Quality Inspection Certificate',
      docFileName: '',
      billTitle: '',
      title: project.title || '',
      contractor: project.contractor || '',
      sanctionOrder: project.sanctionOrder || '',
      budgetLakhs: project.budgetLakhs ?? '',
      tenderLakhs: project.tenderLakhs ?? '',
      utilizedLakhs: project.utilizedLakhs ?? '',
      sanctionDate: project.sanctionDate || '2025-08-15',
      startDate: project.startDate || '2025-09-01',
      expectedCompletionDate: project.expectedCompletionDate || '2027-02-28',
      status: project.status || 'In Progress',
    });
  };

  const handleSaveActionModal = (e) => {
    e.preventDefault();
    if (!actionModal) return;
    const { type, project } = actionModal;

    if (type === 'edit_project') {
      const nextBudget = Number(modalInput.budgetLakhs);
      const nextTender = Number(modalInput.tenderLakhs);
      const nextUtil = Number(modalInput.utilizedLakhs);
      const nextProg = Math.min(100, Math.max(0, Number(modalInput.progress)));
      syncService.updateProject(project.id, {
        title: modalInput.title.trim() || project.title,
        contractor: modalInput.contractor.trim() || project.contractor,
        sanctionOrder: modalInput.sanctionOrder.trim() || project.sanctionOrder,
        budgetLakhs: Number.isFinite(nextBudget) && nextBudget > 0 ? nextBudget : project.budgetLakhs,
        tenderLakhs: Number.isFinite(nextTender) && nextTender > 0 ? nextTender : project.tenderLakhs,
        utilizedLakhs: Number.isFinite(nextUtil) && nextUtil >= 0 ? nextUtil : project.utilizedLakhs,
        progress: Number.isFinite(nextProg) ? nextProg : project.progress,
        sanctionDate: modalInput.sanctionDate || project.sanctionDate,
        startDate: modalInput.startDate || project.startDate,
        expectedCompletionDate: modalInput.expectedCompletionDate || project.expectedCompletionDate,
        status: modalInput.status || project.status,
        auditNotes: modalInput.note || project.auditNotes,
      });
    } else if (type === 'progress') {
      const nextProg = Math.min(100, Math.max(0, Number(modalInput.progress)));
      const nextStatus = nextProg === 100 ? 'Completed' : modalInput.status || 'In Progress';
      syncService.updateProject(project.id, {
        progress: nextProg,
        status: nextStatus,
        expectedCompletionDate: modalInput.expectedCompletionDate || project.expectedCompletionDate,
        auditNotes: modalInput.note || project.auditNotes,
      });
    } else if (type === 'material_bill') {
      const addLakhs = Number(modalInput.amountLakhs) || 0;
      syncService.addMaterialBill(project.id, {
        title: modalInput.billTitle || `Material & Requirement Bill (₹${addLakhs} Lakhs)`,
        amountLakhs: addLakhs,
        note: modalInput.note || 'Raw materials / equipment requirement bill',
      }, project.materialBills || []);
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
      }, project.verifiedBills || []);
    } else if (type === 'certificate') {
      syncService.addCertificate(project.id, {
        title: modalInput.docFileName ? `${modalInput.certType} (${modalInput.docFileName})` : modalInput.certType,
        note: modalInput.note || 'Official document / certificate published',
      }, project.certificates || []);
    } else if (type === 'photo') {
      syncService.addSitePhoto(project.id, {
        caption: modalInput.photoCaption || 'Work-done geotagged site photo',
        gps: modalInput.gps || '15.8497° N, 74.4977° E',
        url: modalInput.photoUrl || DEPT_SITE_PHOTOS[project.department] || '/images/sites/pwd_highway_flyover.jpg',
      });
    } else if (type === 'audit') {
      syncService.updateProject(project.id, {
        lastInspection: new Date().toISOString().split('T')[0],
        auditNotes: modalInput.note || project.auditNotes,
      });
    }
    setActionModal(null);
  };

  const liveModalProject = actionModal
    ? projects.find((p) => p.id === actionModal.project.id) || actionModal.project
    : null;

  const handleUpdateComplaintStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    try {
      await complaintService.updateStatus(selectedComplaint._id, {
        status: statusUpdate.status,
        comment: statusUpdate.actionTaken,
        investigationFindings: statusUpdate.actionTaken,
        actionTaken: statusUpdate.actionTaken,
      });
    } catch {
      // Fallback to local sync store for offline / sample complaints
    }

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

  const renderReceivedComplaintsList = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div
        style={{
          backgroundColor: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#92400e',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          fontSize: '0.84rem',
          fontWeight: 600,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <span>
          <strong>
            {selectedDept ? `${selectedDept.shortName} ` : ''}Received Citizen Complaints Inbox ({deptComplaints.length}):
          </strong>{' '}
          Review complaints submitted by citizens, record official inspection actions, and update complaint status.
        </span>
      </div>

      {deptComplaints.length === 0 ? (
        <div className="card" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
          No citizen complaints received for this department yet.
        </div>
      ) : (
        deptComplaints.map((c) => (
          <div key={c._id} className="card" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0284c7' }}>{c.trackingId}</span>
                <Badge status={c.status} />
                {c.category && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309', backgroundColor: '#fef3c7', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                    {c.category}
                  </span>
                )}
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.25rem' }}>
                {c.subject || c.title}
              </h4>
              <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 0.4rem' }}>{c.description}</p>
              <div style={{ fontSize: '0.76rem', color: '#475569', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {c.project?.title && <span><strong>Project:</strong> {c.project.title}</span>}
                {c.citizenContact?.name && <span><strong>Citizen:</strong> {c.citizenContact.name}</span>}
                {c.locationGeo?.district && <span><strong>Location:</strong> {c.locationGeo.district}</span>}
                {c.actionTaken && <span style={{ color: '#047857' }}><strong>Action Taken:</strong> {c.actionTaken}</span>}
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ fontSize: '0.82rem' }}
              onClick={() => {
                setSelectedComplaint(c);
                setStatusUpdate({
                  status: c.status === 'Submitted' ? 'Under Investigation' : (c.status || 'Resolved'),
                  actionTaken: c.actionTaken || '',
                  rectificationPhoto: c.rectificationPhoto || '',
                  clearanceCertificate: c.clearanceCertificate || '',
                });
              }}
            >
              Review &amp; Update Status
            </button>
          </div>
        ))
      )}
    </div>
  );

  // ============================================================================
  // DIRECT VIEW: RECEIVED CITIZEN COMPLAINTS (Admin without selected dept)
  // ============================================================================
  if (activeTab === 'complaints' && !selectedDept) {
    return (
      <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem', maxWidth: '1040px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f294a', margin: 0 }}>
              Officer Dashboard — Received Citizen Complaints
            </h1>
            <p style={{ color: '#475569', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Signed in as <strong>{user?.name || 'Authority Officer'}</strong>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setActiveTab('projects');
              setSearchParams({});
            }}
            style={{ fontSize: '0.84rem' }}
          >
            <ArrowLeft size={15} /> Back to Department Workspace
          </button>
        </div>

        {renderReceivedComplaintsList()}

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
            <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.65rem', backgroundColor: '#ffffff', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>Complaint Action &amp; Resolution</div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f294a', margin: 0 }}>
                    Update Complaint: {selectedComplaint.trackingId}
                  </h3>
                </div>
                <button type="button" onClick={() => setSelectedComplaint(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={18} color="#64748b" />
                </button>
              </div>
              <form onSubmit={handleUpdateComplaintStatus} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div>
                  <label className="form-label">New Status</label>
                  <select
                    className="form-select"
                    value={statusUpdate.status}
                    onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                  >
                    <option value="Under Review">Under Review</option>
                    <option value="Site Inspection Scheduled">Site Inspection Scheduled</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Action Taken">Action Taken</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Action Taken / Official Inspection Remarks</label>
                  <textarea
                    rows="3"
                    className="form-textarea"
                    placeholder="Enter field inspection findings, penalty levied, or rectification action taken..."
                    value={statusUpdate.actionTaken}
                    onChange={(e) => setStatusUpdate({ ...statusUpdate, actionTaken: e.target.value })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label">Work Done / Rectification Photo</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="rectification-site-photo.jpg"
                      value={statusUpdate.rectificationPhoto}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, rectificationPhoto: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label">Clearance Certificate Ref.</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Clearance-Cert-2026-09.pdf"
                      value={statusUpdate.clearanceCertificate}
                      onChange={(e) => setStatusUpdate({ ...statusUpdate, clearanceCertificate: e.target.value })}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setSelectedComplaint(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save &amp; Update Complaint
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // ONBOARDING STEP 1: DEPARTMENT SELECTION (Super Admin / Auditor only)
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
          <p style={{ color: '#475569', fontSize: '0.95rem', maxWidth: '620px', margin: '0 auto 1rem' }}>
            Welcome, <strong>{user?.name || 'Authority Officer'}</strong>. Choose the department you are supervising to load its jurisdiction hierarchy, or view received citizen complaints directly.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('complaints');
              setSearchParams({ tab: 'complaints' });
            }}
            style={{
              backgroundColor: '#fffbeb',
              color: '#b45309',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              padding: '0.5rem 1rem',
              fontSize: '0.84rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <AlertCircle size={15} /> Received Citizen Complaints ({complaints.length}) &rarr;
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {AUTHORITY_DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              onClick={() =>
                updateAuthorityWorkspace({
                  departmentId: dept.id,
                  districtId: 'ALL',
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
  // MAIN WORKSPACE: DEPARTMENT-SCOPED PROJECTS, DOCS/PHOTOS & COMPLAINTS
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
            {activeTab === 'complaints'
              ? `${selectedDept.shortName} — Received Citizen Complaints`
              : 'Authority Supervision & Audit Workspace'}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {activeTab === 'complaints' && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('projects');
                setSearchParams({});
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'rgba(255,255,255,0.16)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '0.5rem',
                padding: '0.5rem 0.9rem',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={14} /> Back to {selectedDept.shortName} Projects
            </button>
          )}
          {!isDepartmentOfficial && (
            <button
              onClick={() =>
                updateAuthorityWorkspace({ departmentId: '', districtId: 'ALL', talukaId: '', gramPanchayatId: '' })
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
          )}
        </div>
      </div>

      {activeTab !== 'complaints' && (
        <>
          {/* Step-by-Step Cascading Jurisdiction Filter */}
          <div
            className="card"
            style={{
              padding: '1.15rem 1.35rem',
              marginBottom: '1.5rem',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', fontWeight: 700, color: '#0f294a' }}>
                <Layers size={16} color="#0284c7" />
                {selectedDept.shortName.toUpperCase()} JURISDICTION FILTER (ALL DISTRICTS &rarr; DISTRICT &rarr; TALUKA &rarr; GRAM PANCHAYAT)
              </div>
              <input
                type="text"
                className="form-control"
                placeholder={`Search ${selectedDept.shortName} projects, districts, sanction no...`}
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                style={{ maxWidth: '300px', padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              {/* 1. District */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#475569', marginBottom: '0.3rem' }}>
                  1. District Scope
                </label>
                <select
                  className="form-select"
                  value={effectiveDistrictId}
                  onChange={(e) =>
                    updateAuthorityWorkspace({
                      districtId: e.target.value,
                      talukaId: '',
                      gramPanchayatId: '',
                    })
                  }
                >
                  <option value="ALL">All 31 Districts (Entire State)</option>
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
                  disabled={isAllDistricts}
                  value={authorityWorkspace.talukaId}
                  onChange={(e) =>
                    updateAuthorityWorkspace({
                      talukaId: e.target.value,
                      gramPanchayatId: '',
                    })
                  }
                >
                  <option value="">
                    {isAllDistricts ? 'Select a District to filter Talukas' : 'All Talukas (District Major View)'}
                  </option>
                  {selectedDistrict?.taluks.map((t) => (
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="card" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>
                Active {selectedDept.shortName} Works ({currentLevel === 'statewide' ? 'All 31 Districts' : currentLevel === 'district' ? 'District' : 'Local/Micro'})
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0f294a', marginTop: '0.2rem' }}>{stats.count}</div>
            </div>
            <div className="card" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Allocated / Tender Value</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#0284c7', marginTop: '0.2rem' }}>{formatBudget(stats.totalBudget)}</div>
              <div style={{ fontSize: '0.72rem', color: '#6d28d9', fontWeight: 600 }}>Tender: {formatBudget(stats.totalTender)}</div>
            </div>
            <div className="card" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Expenditure / Balance</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: '#15803d', marginTop: '0.2rem' }}>
                {stats.utilizationPct}% <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>({formatBudget(stats.totalUtilized)})</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#b45309', fontWeight: 600 }}>Remaining: {formatBudget(stats.totalRemaining)}</div>
            </div>
            <div className="card" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Complaints / Flagged</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 800, color: stats.flaggedCount > 0 ? '#dc2626' : '#0f294a', marginTop: '0.2rem' }}>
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
              {selectedDept.shortName} Projects ({projects.length})
            </button>
            <button
              onClick={() => {
                setActiveTab('complaints');
                setSearchParams({ tab: 'complaints' });
              }}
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
              Received Citizen Complaints ({deptComplaints.length})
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
              + Add / Sanction {selectedDept.shortName} Work
            </button>
            <button
              onClick={() => setActiveTab('audit_logs')}
              style={{
                padding: '0.7rem 1.2rem',
                border: 'none',
                background: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                color: activeTab === 'audit_logs' ? '#0284c7' : '#64748b',
                borderBottom: activeTab === 'audit_logs' ? '2px solid #0284c7' : '2px solid transparent',
                marginBottom: '-2px',
                cursor: 'pointer',
              }}
            >
              Security &amp; Audit Trail
            </button>
          </div>
        </>
      )}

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
                {currentLevel === 'statewide'
                  ? `${selectedDept.shortName.toUpperCase()} — ALL 31 DISTRICTS (STATEWIDE WORKS)`
                  : currentLevel === 'district'
                    ? `${selectedDistrict?.name?.toUpperCase()} DISTRICT — MAJOR INFRASTRUCTURE`
                    : currentLevel === 'taluka'
                      ? `TALUKA LEVEL (${selectedTaluk?.name?.toUpperCase()}) — LOCAL WORKS`
                      : `GRAM PANCHAYAT (${selectedGP?.name?.toUpperCase()}) — MICRO WORKS`}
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
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
                        {p.districtName ? `${p.districtName} • ` : ''}{p.id} • {p.sanctionOrder}
                      </span>
                      <Badge status={p.status} />
                    </div>

                    <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#0f294a', marginBottom: '0.45rem', lineHeight: 1.35 }}>
                      {p.title}
                    </h3>

                    <div style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '0.45rem' }}>
                      <strong>Contractor:</strong> {p.contractor}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#0369a1', fontWeight: 600, marginBottom: '0.65rem' }}>
                      Photos: {p.photos?.length || 0} • Docs &amp; Bills: {(p.certificates?.length || 0) + (p.materialBills?.length || 0) + (p.verifiedBills?.length || 0)}
                    </div>

                    {/* Budget, Tender, Expenditure, Balance & Progress */}
                    <div style={{ backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '0.5rem', marginBottom: '0.85rem', border: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem 0.6rem', fontSize: '0.78rem', marginBottom: '0.4rem' }}>
                        <span style={{ color: '#475569' }}>Allocated: <strong>{formatBudget(p.budgetLakhs)}</strong></span>
                        <span style={{ color: '#6d28d9', textAlign: 'right' }}>Tender: <strong>{formatBudget(p.tenderLakhs ?? p.budgetLakhs)}</strong></span>
                        <span style={{ color: '#15803d', fontWeight: 700 }}>Spent: {formatBudget(p.utilizedLakhs)} ({utilPct}%)</span>
                        <span style={{ color: '#b45309', fontWeight: 700, textAlign: 'right' }}>Balance: {formatBudget(p.remainingLakhs ?? Math.max(0, (p.budgetLakhs || 0) - (p.utilizedLakhs || 0)))}</span>
                      </div>
                      <div style={{ height: '6px', backgroundColor: '#e2e8f0', borderRadius: '9999px', overflow: 'hidden', marginBottom: '0.45rem' }}>
                        <div style={{ width: `${utilPct}%`, height: '100%', backgroundColor: p.status === 'Delayed' ? '#dc2626' : '#0284c7' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', flexWrap: 'wrap', gap: '0.25rem' }}>
                        <span>Progress: <strong>{p.progress}%</strong></span>
                        <span>Approved: {p.sanctionDate || '2025-08-15'}</span>
                        <span>Start: {p.startDate || '2025-09-01'}</span>
                        <span>Target: <strong>{p.expectedCompletionDate || '2027-02-28'}</strong></span>
                      </div>
                    </div>

                    {(() => {
                      const autoAlerts = detectProjectDiscrepancies(p);
                      if (!p.discrepancyFlag && autoAlerts.length === 0) return null;
                      return (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.25rem',
                            backgroundColor: '#fef2f2',
                            color: '#b91c1c',
                            padding: '0.45rem 0.65rem',
                            borderRadius: '0.4rem',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            marginBottom: '0.75rem',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <AlertTriangle size={14} /> Discrepancy Alert ({autoAlerts.length || 1}):
                          </div>
                          {autoAlerts.length > 0 ? (
                            autoAlerts.slice(0, 2).map((a, idx) => (
                              <div key={idx} style={{ fontWeight: 500 }}>
                                &bull; {a.title}: {a.detail}
                              </div>
                            ))
                          ) : (
                            <div>{p.auditNotes}</div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Full Authority Upload, Update & Delete Actions */}
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                    <button className="btn btn-primary" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('photo', p)}>
                      + Photo / Evidence
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('certificate', p)}>
                      + Document
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('material_bill', p)}>
                      Material Bill
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('verified_bill', p)}>
                      Verified Bill
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('manage_evidence', p)}>
                      Manage Docs &amp; Photos ({(p.photos?.length || 0) + (p.certificates?.length || 0) + (p.materialBills?.length || 0) + (p.verifiedBills?.length || 0)})
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => openActionModal('edit_project', p)}>
                      <Pencil size={12} /> Edit Info
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('progress', p)}>
                      Update Progress
                    </button>
                    <button className="btn btn-outline" style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem' }} onClick={() => openActionModal('audit', p)}>
                      Audit Log ({p.grievancesCount})
                    </button>
                    <button
                      className="btn btn-outline"
                      style={{ fontSize: '0.74rem', padding: '0.32rem 0.6rem', color: '#dc2626', borderColor: '#fecaca', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                      onClick={() => {
                        if (window.confirm(`Delete "${p.title}" from ${selectedDept.shortName}?`)) {
                          syncService.deleteProject(p.id);
                        }
                      }}
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: RECEIVED CITIZEN COMPLAINTS */}
      {activeTab === 'complaints' && renderReceivedComplaintsList()}

      {/* TAB 4: SECURITY & AUDIT TRAIL */}
      {activeTab === 'audit_logs' && (
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f294a', margin: 0 }}>
                Centralized Security &amp; Administrative Audit Log (RBAC Protected)
              </h3>
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.2rem' }}>
                Immutable MongoDB trail of project updates, document uploads, and complaint resolutions performed by authorized users.
              </p>
            </div>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0369a1', backgroundColor: '#e0f2fe', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
              {auditLogs.length} Logged Event(s)
            </span>
          </div>

          {loadingLogs ? (
            <div style={{ color: '#64748b', fontSize: '0.88rem' }}>Loading audit trail...</div>
          ) : auditLogs.length === 0 ? (
            <div style={{ color: '#64748b', fontSize: '0.88rem' }}>No audit log records found yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {auditLogs.map((log) => (
                <div key={log._id} style={{ padding: '0.75rem 0.9rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.82rem' }}>
                  <div>
                    <span style={{ fontWeight: 800, color: '#0f294a' }}>{log.action}</span>{' '}
                    <span style={{ color: '#475569' }}>({log.entityType})</span>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                      Performed by: <strong>{log.performedBy?.name || 'Citizen / Portal User'}</strong>
                      {log.performedBy?.kgid ? ` (${log.performedBy.kgid})` : ''} &bull; Role: {log.performedBy?.role || 'public'}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'right' }}>
                    {new Date(log.timestamp || log.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ADD / SANCTION DEPARTMENT WORK */}
      {activeTab === 'create' && (
        <div className="card" style={{ maxWidth: '860px', padding: '1.75rem', borderTop: '4px solid #0284c7' }}>
          <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem', marginBottom: '1.25rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
              Administrative Sanction &amp; Work Publication
            </span>
            <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#0f294a', margin: '0.15rem 0 0' }}>
              Add New {selectedDept.name} Project
            </h3>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const chosenDistrictId = !isAllDistricts
                ? effectiveDistrictId
                : newProject.targetDistrictId || 'belagavi';
              const chosenDistObj = JURISDICTION_HIERARCHY.find((d) => d.id === chosenDistrictId);
              const chosenTalukId = selectedTaluk?.id || newProject.targetTalukaId || '';
              syncService.addCustomProject({
                title: newProject.title,
                description: newProject.description,
                department: selectedDept.id,
                districtId: chosenDistrictId,
                districtName: chosenDistObj?.name || chosenDistrictId,
                talukaId: chosenTalukId || undefined,
                gramPanchayatId: selectedGP?.id || undefined,
                level: selectedGP ? 'gram_panchayat' : chosenTalukId ? 'taluka' : 'district',
                scale: selectedGP || chosenTalukId ? 'Local / Micro Work' : 'Major Infrastructure',
                budgetLakhs: Number(newProject.sanctionedBudget) || 25,
                tenderLakhs: Number(newProject.tenderAmount) || Number(newProject.sanctionedBudget) || 25,
                sanctionDate: newProject.sanctionDate || '2025-08-15',
                startDate: newProject.startDate || '2025-09-01',
                expectedCompletionDate: newProject.expectedCompletionDate || '2027-02-28',
                sanctionOrder: newProject.sanctionOrderNo,
                contractor: newProject.contractor,
              });
              setNewProject({
                title: '',
                description: '',
                sanctionedBudget: '',
                tenderAmount: '',
                sanctionOrderNo: '',
                contractor: '',
                sanctionDate: '2025-08-15',
                startDate: '2025-09-01',
                expectedCompletionDate: '2027-02-28',
                targetDistrictId: chosenDistrictId,
                targetTalukaId: '',
              });
              setActiveTab('projects');
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">District</label>
                <select
                  className="form-select"
                  value={!isAllDistricts ? effectiveDistrictId : newProject.targetDistrictId}
                  disabled={!isAllDistricts}
                  onChange={(e) =>
                    setNewProject({ ...newProject, targetDistrictId: e.target.value, targetTalukaId: '' })
                  }
                >
                  {JURISDICTION_HIERARCHY.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Department (Assigned)</label>
                <input
                  type="text"
                  className="form-input"
                  value={selectedDept.name}
                  readOnly
                  style={{ backgroundColor: '#f1f5f9', fontWeight: 700 }}
                />
              </div>
            </div>
            <div>
              <label className="form-label">Project / Work Title</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder={`e.g., ${selectedDept.shortName} Road / Infrastructure Package`}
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
                <label className="form-label">Tender / Contract Amount (₹ Lakhs)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  placeholder="42.5"
                  value={newProject.tenderAmount}
                  onChange={(e) => setNewProject({ ...newProject, tenderAmount: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
              <div>
                <label className="form-label">Approval / Sanction Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newProject.sanctionDate}
                  onChange={(e) => setNewProject({ ...newProject, sanctionDate: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Project Start Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={newProject.startDate}
                  onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Target Completion Date (Min 1 Yr)</label>
                <input
                  type="date"
                  className="form-input"
                  value={newProject.expectedCompletionDate}
                  onChange={(e) => setNewProject({ ...newProject, expectedCompletionDate: e.target.value })}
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
          <div className="card" style={{ maxWidth: actionModal.type === 'manage_evidence' ? '640px' : '480px', width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '1.5rem', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f294a', margin: 0 }}>
                {actionModal.type === 'edit_project'
                  ? 'Update Project Information'
                  : actionModal.type === 'manage_evidence'
                    ? 'Manage Documents, Bills & Photo Evidence'
                    : actionModal.type === 'progress'
                      ? 'Update Physical Progress'
                      : actionModal.type === 'material_bill'
                        ? 'Upload Material & Requirement Bill'
                        : actionModal.type === 'verified_bill'
                          ? 'Upload Verified Financial Bill'
                          : actionModal.type === 'certificate'
                            ? 'Upload Official Document / Certificate'
                            : actionModal.type === 'photo'
                              ? 'Upload Work-Done & Geotagged Photo'
                              : 'Inspection & Audit Log'}
              </h3>
              <button onClick={() => setActionModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748b" />
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '1rem' }}>
              <strong>{liveModalProject?.title}</strong>
            </p>

            {actionModal.type === 'manage_evidence' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { key: 'photos', label: 'Geotagged Photos & Site Evidence', addType: 'photo' },
                  { key: 'certificates', label: 'Official Documents & Certificates', addType: 'certificate' },
                  { key: 'materialBills', label: 'Material & Requirement Bills', addType: 'material_bill' },
                  { key: 'verifiedBills', label: 'Verified Payment Vouchers', addType: 'verified_bill' },
                ].map((section) => {
                  const items = liveModalProject?.[section.key] || [];
                  return (
                    <div key={section.key} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.85rem', backgroundColor: '#f8fafc' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong style={{ fontSize: '0.84rem', color: '#0f294a' }}>
                          {section.label} ({items.length})
                        </strong>
                        <button
                          type="button"
                          className="btn btn-primary"
                          style={{ fontSize: '0.72rem', padding: '0.2rem 0.55rem' }}
                          onClick={() => openActionModal(section.addType, liveModalProject)}
                        >
                          + Add
                        </button>
                      </div>
                      {items.length === 0 ? (
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>No records uploaded yet.</div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                          {items.map((item) => (
                            <div
                              key={item.id}
                              style={{
                                backgroundColor: '#ffffff',
                                border: '1px solid #e2e8f0',
                                borderRadius: '6px',
                                padding: '0.55rem 0.7rem',
                                fontSize: '0.8rem',
                              }}
                            >
                              {editingItem?.id === item.id && editingItem?.listField === section.key ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editingItem.title}
                                    onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                                    placeholder={section.key === 'photos' ? 'Caption' : 'Title'}
                                  />
                                  <input
                                    type="text"
                                    className="form-input"
                                    value={editingItem.note}
                                    onChange={(e) => setEditingItem({ ...editingItem, note: e.target.value })}
                                    placeholder={section.key === 'photos' ? 'GPS Coordinates' : 'Remarks / Note'}
                                  />
                                  <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                    <button type="button" className="btn btn-outline" style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }} onClick={() => setEditingItem(null)}>
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-primary"
                                      style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem' }}
                                      onClick={() => {
                                        const patch =
                                          section.key === 'photos'
                                            ? { caption: editingItem.title, gps: editingItem.note }
                                            : { title: editingItem.title, note: editingItem.note };
                                        syncService.updateProjectItem(liveModalProject.id, section.key, item.id, patch, liveModalProject[section.key] || []);
                                        setEditingItem(null);
                                      }}
                                    >
                                      Save
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                  <div>
                                    <div style={{ fontWeight: 700, color: '#0f294a' }}>
                                      {item.caption || item.title}
                                      {item.amountLakhs ? ` — ₹${item.amountLakhs} Lakhs` : ''}
                                    </div>
                                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                      {item.gps || item.note || ''} {item.uploadedAt ? `• ${item.uploadedAt}` : ''}
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
                                    {section.key !== 'photos' && (
                                      <button
                                        type="button"
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.7rem', padding: '0.2rem 0.45rem', color: '#15803d', borderColor: '#86efac' }}
                                        onClick={() => setPreviewDoc({ doc: item, project: liveModalProject })}
                                      >
                                        View
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      className="btn btn-outline"
                                      style={{ fontSize: '0.7rem', padding: '0.2rem 0.45rem' }}
                                      onClick={() =>
                                        setEditingItem({
                                          listField: section.key,
                                          id: item.id,
                                          title: item.caption || item.title || '',
                                          note: item.gps || item.note || '',
                                        })
                                      }
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline"
                                      style={{ fontSize: '0.7rem', padding: '0.2rem 0.45rem', color: '#dc2626', borderColor: '#fecaca' }}
                                      onClick={() => syncService.deleteProjectItem(liveModalProject.id, section.key, item.id, liveModalProject[section.key] || [])}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setActionModal(null)}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveActionModal} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                {actionModal.type === 'edit_project' && (
                  <>
                    <div>
                      <label className="form-label">Project / Work Title</label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        value={modalInput.title}
                        onChange={(e) => setModalInput({ ...modalInput, title: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div>
                        <label className="form-label">Contractor</label>
                        <input
                          type="text"
                          required
                          className="form-input"
                          value={modalInput.contractor}
                          onChange={(e) => setModalInput({ ...modalInput, contractor: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Sanction Order No.</label>
                        <input
                          type="text"
                          required
                          className="form-input"
                          value={modalInput.sanctionOrder}
                          onChange={(e) => setModalInput({ ...modalInput, sanctionOrder: e.target.value })}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label className="form-label">Budget (₹ Lakhs)</label>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input"
                          value={modalInput.budgetLakhs}
                          onChange={(e) => setModalInput({ ...modalInput, budgetLakhs: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Tender (₹ Lakhs)</label>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input"
                          value={modalInput.tenderLakhs}
                          onChange={(e) => setModalInput({ ...modalInput, tenderLakhs: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Utilized (₹ Lakhs)</label>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input"
                          value={modalInput.utilizedLakhs}
                          onChange={(e) => setModalInput({ ...modalInput, utilizedLakhs: e.target.value })}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label className="form-label">Progress (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="form-input"
                          value={modalInput.progress}
                          onChange={(e) => setModalInput({ ...modalInput, progress: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Status</label>
                        <select
                          className="form-select"
                          value={modalInput.status}
                          onChange={(e) => setModalInput({ ...modalInput, status: e.target.value })}
                        >
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Delayed">Delayed</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
                      <div>
                        <label className="form-label">Approval Date</label>
                        <input
                          type="date"
                          className="form-input"
                          value={modalInput.sanctionDate}
                          onChange={(e) => setModalInput({ ...modalInput, sanctionDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Start Date</label>
                        <input
                          type="date"
                          className="form-input"
                          value={modalInput.startDate}
                          onChange={(e) => setModalInput({ ...modalInput, startDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="form-label">Target Completion</label>
                        <input
                          type="date"
                          className="form-input"
                          value={modalInput.expectedCompletionDate}
                          onChange={(e) => setModalInput({ ...modalInput, expectedCompletionDate: e.target.value })}
                        />
                      </div>
                    </div>
                  </>
                )}
                {actionModal.type === 'progress' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
                    <div>
                      <label className="form-label">Completion (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        className="form-input"
                        value={modalInput.progress}
                        onChange={(e) => setModalInput({ ...modalInput, progress: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label">Development Status</label>
                      <select
                        className="form-select"
                        value={modalInput.status}
                        onChange={(e) => setModalInput({ ...modalInput, status: e.target.value })}
                      >
                        <option value="In Progress">In Progress</option>
                        <option value="Delayed">Delayed</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Target Date</label>
                      <input
                        type="date"
                        className="form-input"
                        value={modalInput.expectedCompletionDate}
                        onChange={(e) => setModalInput({ ...modalInput, expectedCompletionDate: e.target.value })}
                      />
                    </div>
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
                  <>
                    <div>
                      <label className="form-label">Document / Certificate Type</label>
                      <select
                        className="form-select"
                        value={modalInput.certType}
                        onChange={(e) => setModalInput({ ...modalInput, certType: e.target.value })}
                      >
                        <option value="Sanction Order">Sanction Order</option>
                        <option value="Quality Inspection Certificate">Quality Inspection Certificate</option>
                        <option value="Work Completion Certificate">Work Completion Certificate</option>
                        <option value="Measurement Book (MB) Extract">Measurement Book (MB) Extract</option>
                        <option value="Tender Award Document">Tender Award Document</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Attach Document File (Optional PDF/Image)</label>
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        className="form-input"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setModalInput({ ...modalInput, docFileName: file.name });
                        }}
                      />
                    </div>
                  </>
                )}
                {actionModal.type === 'photo' && (
                  <>
                    <div>
                      <label className="form-label">Photo / Evidence Caption</label>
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
                      <label className="form-label">Select Photo File (Optional)</label>
                      <input
                        type="file"
                        accept="image/*"
                        className="form-input"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                setModalInput((prev) => ({ ...prev, photoUrl: reader.result }));
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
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
            )}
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
          <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '1.65rem', backgroundColor: '#ffffff', boxShadow: '0 20px 50px rgba(15, 23, 42, 0.28)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>Complaint Action &amp; Resolution</div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f294a', margin: 0 }}>
                  Update Complaint: {selectedComplaint.trackingId}
                </h3>
              </div>
              <button type="button" onClick={() => setSelectedComplaint(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} color="#64748b" />
              </button>
            </div>
            <form onSubmit={handleUpdateComplaintStatus} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label className="form-label">New Status</label>
                <select
                  className="form-select"
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                >
                  <option value="Under Review">Under Review</option>
                  <option value="Site Inspection Scheduled">Site Inspection Scheduled</option>
                  <option value="Under Investigation">Under Investigation</option>
                  <option value="Action Taken">Action Taken</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div>
                <label className="form-label">Action Taken / Official Inspection Remarks</label>
                <textarea
                  rows="3"
                  className="form-textarea"
                  placeholder="Enter field inspection findings, penalty levied, or rectification action taken..."
                  value={statusUpdate.actionTaken}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, actionTaken: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label className="form-label">Work Done / Rectification Photo</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="rectification-site-photo.jpg"
                    value={statusUpdate.rectificationPhoto}
                    onChange={(e) => setStatusUpdate({ ...statusUpdate, rectificationPhoto: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Clearance Certificate Ref.</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Clearance-Cert-2026-09.pdf"
                    value={statusUpdate.clearanceCertificate}
                    onChange={(e) => setStatusUpdate({ ...statusUpdate, clearanceCertificate: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" className="btn btn-outline" onClick={() => setSelectedComplaint(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save &amp; Update Complaint
                </button>
              </div>
            </form>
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

export default AdminDashboard;
