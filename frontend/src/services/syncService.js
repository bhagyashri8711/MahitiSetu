import { getProjectsForJurisdiction } from '../data/authorityHierarchy';
import { buildOfficialGovRecords } from '../utils/govDocGenerator';

const OVERRIDES_KEY = 'mahitsetu_project_overrides_v1';
const CUSTOM_PROJECTS_KEY = 'mahitsetu_custom_projects_v1';
const DELETED_PROJECTS_KEY = 'mahitsetu_deleted_projects_v1';
const COMPLAINTS_KEY = 'mahitsetu_synced_complaints_v1';

const emitSync = () => {
  window.dispatchEvent(new CustomEvent('mahitsetu-sync'));
};

export const syncService = {
  getOverrides() {
    try {
      return JSON.parse(localStorage.getItem(OVERRIDES_KEY) || '{}');
    } catch {
      return {};
    }
  },

  updateProject(projectId, patch) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    all[projectId] = { ...prev, ...patch, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return all[projectId];
  },

  addSitePhoto(projectId, photo) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.photos || [];
    const next = [
      {
        id: 'PHO-' + Date.now(),
        uploadedAt: new Date().toLocaleString(),
        gps: photo.gps || '15.8497° N, 74.4977° E',
        url: photo.url || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=800&q=80',
        ...photo,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, photos: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  addCertificate(projectId, cert, baseList = []) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.certificates !== undefined ? prev.certificates : baseList;
    const next = [
      {
        id: 'CERT-' + Date.now(),
        uploadedAt: new Date().toISOString().split('T')[0],
        status: 'OFFICIALLY CERTIFIED',
        digitalSeal: 'NIC e-Sign Verified • Govt. of Karnataka',
        kind: 'certificate',
        ...cert,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, certificates: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  addMaterialBill(projectId, bill, baseList = []) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.materialBills !== undefined ? prev.materialBills : baseList;
    const next = [
      {
        id: 'MAT-' + Date.now(),
        billNo: 'EPROC/GOK/MAT/' + Date.now().toString().slice(-5),
        uploadedAt: new Date().toISOString().split('T')[0],
        status: 'MATERIAL VERIFIED',
        digitalSeal: 'e-Procurement Material Quality Cleared (GOK)',
        kind: 'material_bill',
        ...bill,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, materialBills: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  addVerifiedBill(projectId, bill, baseList = []) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.verifiedBills !== undefined ? prev.verifiedBills : baseList;
    const next = [
      {
        id: 'VFB-' + Date.now(),
        billNo: 'KHJ2/GOK/DDO/' + Date.now().toString().slice(-5),
        treasuryToken: 'GOK-DDO-' + Date.now().toString().slice(-6),
        uploadedAt: new Date().toISOString().split('T')[0],
        status: 'GOVT APPROVED • PAID',
        digitalSeal: 'Digitally Signed • Khajane-II (Govt. of Karnataka)',
        kind: 'verified_bill',
        ...bill,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, verifiedBills: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  getCustomProjects() {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_PROJECTS_KEY) || '[]');
    } catch {
      return [];
    }
  },

  addCustomProject(project) {
    const list = this.getCustomProjects();
    const baseProj = {
      id: 'PRJ-NEW-' + Date.now().toString().slice(-5),
      utilizedLakhs: 0,
      progress: 0,
      status: 'In Progress',
      lastInspection: new Date().toISOString().split('T')[0],
      grievancesCount: 0,
      discrepancyFlag: false,
      auditNotes: 'Newly sanctioned work published by Authority.',
      ...project,
    };
    const govDocs = buildOfficialGovRecords(baseProj);
    const newProj = {
      ...baseProj,
      verifiedBills: baseProj.verifiedBills || govDocs.verifiedBills,
      materialBills: baseProj.materialBills || govDocs.materialBills,
      certificates: baseProj.certificates || govDocs.certificates,
    };
    list.unshift(newProj);
    localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(list));
    emitSync();
    return newProj;
  },

  getDeletedProjectIds() {
    try {
      return JSON.parse(localStorage.getItem(DELETED_PROJECTS_KEY) || '[]');
    } catch {
      return [];
    }
  },

  deleteProject(projectId) {
    const custom = this.getCustomProjects().filter((p) => p.id !== projectId);
    localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(custom));

    const deleted = this.getDeletedProjectIds();
    if (!deleted.includes(projectId)) {
      deleted.push(projectId);
      localStorage.setItem(DELETED_PROJECTS_KEY, JSON.stringify(deleted));
    }

    const overrides = this.getOverrides();
    if (overrides[projectId]) {
      delete overrides[projectId];
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
    }
    emitSync();
  },

  updateProjectItem(projectId, listField, itemId, patch, baseList = []) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev[listField] !== undefined ? prev[listField] : baseList;
    const next = existing.map((item) =>
      item.id === itemId ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item
    );
    all[projectId] = { ...prev, [listField]: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  deleteProjectItem(projectId, listField, itemId, baseList = []) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev[listField] !== undefined ? prev[listField] : baseList;
    const next = existing.filter((item) => item.id !== itemId);
    all[projectId] = { ...prev, [listField]: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  getSyncedProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId }) {
    const deletedIds = new Set(this.getDeletedProjectIds());
    const base = getProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId });
    const custom = this.getCustomProjects().filter((p) => {
      if (departmentId && p.department !== departmentId) return false;
      if (!districtId || districtId === 'ALL') return true;
      if (p.districtId !== districtId) return false;
      if (gramPanchayatId) return p.gramPanchayatId === gramPanchayatId;
      if (talukaId) return p.talukaId === talukaId;
      return true;
    });

    const overrides = this.getOverrides();
    return [...custom, ...base]
      .filter((p) => !deletedIds.has(p.id))
      .map((p) => {
        const govDocs = buildOfficialGovRecords(p);
        const mergedBase = {
          ...p,
          verifiedBills: p.verifiedBills || govDocs.verifiedBills,
          materialBills: p.materialBills || govDocs.materialBills,
          certificates: p.certificates || govDocs.certificates,
        };
        const ov = overrides[p.id];
        const merged = ov ? { ...mergedBase, ...ov } : mergedBase;
        const budgetLakhs = Number(merged.budgetLakhs || 0);
        const utilizedLakhs = Number(merged.utilizedLakhs || 0);
        const tenderLakhs =
          merged.tenderLakhs !== undefined && merged.tenderLakhs !== ''
            ? Number(merged.tenderLakhs)
            : Math.round(budgetLakhs * 0.95 * 10) / 10;
        const remainingLakhs = Math.max(0, Math.round((budgetLakhs - utilizedLakhs) * 10) / 10);
        const isCompleted = merged.status === 'Completed' || Number(merged.progress || 0) >= 100;
        const isDelayed = merged.status === 'Delayed';
        return {
          ...merged,
          tenderLakhs,
          remainingLakhs,
          sanctionDate:
            merged.sanctionDate ||
            (isCompleted ? '2024-11-15' : isDelayed ? '2025-04-10' : '2025-08-15'),
          startDate:
            merged.startDate ||
            (isCompleted ? '2024-12-10' : isDelayed ? '2025-05-01' : '2025-09-01'),
          expectedCompletionDate:
            merged.expectedCompletionDate ||
            (isCompleted ? '2026-06-30' : isDelayed ? '2026-09-30' : '2027-02-28'),
          actualCompletionDate:
            merged.actualCompletionDate || (isCompleted ? '2026-11-28' : ''),
        };
      });
  },

  getSyncedComplaints() {
    try {
      return JSON.parse(localStorage.getItem(COMPLAINTS_KEY) || '[]');
    } catch {
      return [];
    }
  },

  addCitizenComplaint(complaint) {
    const list = this.getSyncedComplaints();
    const newComp = {
      _id: 'CMP-' + Date.now(),
      trackingId: 'MS-GRV-' + Math.floor(1000 + Math.random() * 9000),
      status: 'Submitted',
      createdAt: new Date().toISOString(),
      ...complaint,
    };
    list.unshift(newComp);
    localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(list));
    emitSync();
    return newComp;
  },

  resolveComplaint(complaintId, resolution) {
    const list = this.getSyncedComplaints();
    const updated = list.map((c) =>
      c._id === complaintId
        ? {
            ...c,
            ...resolution,
            resolvedAt: new Date().toISOString().split('T')[0],
          }
        : c
    );
    localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(updated));
    emitSync();
    return updated;
  },
};
