import { getProjectsForJurisdiction } from '../data/authorityHierarchy';

const OVERRIDES_KEY = 'mahitsetu_project_overrides_v1';
const CUSTOM_PROJECTS_KEY = 'mahitsetu_custom_projects_v1';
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

  addCertificate(projectId, cert) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.certificates || [];
    const next = [
      {
        id: 'CERT-' + Date.now(),
        uploadedAt: new Date().toISOString().split('T')[0],
        ...cert,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, certificates: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  addMaterialBill(projectId, bill) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.materialBills || [];
    const next = [
      {
        id: 'MAT-' + Date.now(),
        uploadedAt: new Date().toISOString().split('T')[0],
        ...bill,
      },
      ...existing,
    ];
    all[projectId] = { ...prev, materialBills: next, updatedAt: new Date().toISOString() };
    localStorage.setItem(OVERRIDES_KEY, JSON.stringify(all));
    emitSync();
    return next;
  },

  addVerifiedBill(projectId, bill) {
    const all = this.getOverrides();
    const prev = all[projectId] || {};
    const existing = prev.verifiedBills || [];
    const next = [
      {
        id: 'VFB-' + Date.now(),
        uploadedAt: new Date().toISOString().split('T')[0],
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
    const newProj = {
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
    list.unshift(newProj);
    localStorage.setItem(CUSTOM_PROJECTS_KEY, JSON.stringify(list));
    emitSync();
    return newProj;
  },

  getSyncedProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId }) {
    const base = getProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId });
    const custom = this.getCustomProjects().filter((p) => {
      if (departmentId && p.department !== departmentId) return false;
      if (districtId && p.districtId !== districtId) return false;
      if (gramPanchayatId) return p.gramPanchayatId === gramPanchayatId;
      if (talukaId) return p.talukaId === talukaId;
      return p.level === 'district';
    });

    const overrides = this.getOverrides();
    return [...custom, ...base].map((p) => {
      const ov = overrides[p.id];
      return ov ? { ...p, ...ov } : p;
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
