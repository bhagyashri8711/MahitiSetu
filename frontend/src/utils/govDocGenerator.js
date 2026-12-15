// Deterministic Government of Karnataka Approved Bill & Formal Certificate Generator
// Generates formal Government of Karnataka Bills, GFR 12-C Utilization Certificate,
// Work Order Approval, QC Inspection Certificate (when inspected), and Completion Certificate (when completed).

const DEPT_DISPLAY = {
  PWD: {
    name: 'Public Works Department (PWD)',
    code: 'KA-PWD',
    division: 'PWD Division',
    officerTitle: 'Executive Engineer',
    qcOfficerTitle: 'Deputy Executive Engineer (Quality Control Sub-Division)',
    superTitle: 'Superintending Engineer, PWD Circle',
    material1: 'Bitumen VG-30 Grade, TMT Fe-500D Steel & RMC M-40 Concrete Mix Supply Bill',
    material2: 'Crash Barriers, Road Marking Thermoplastic & Granular Sub-Base Aggregate Bill',
    authority: 'Executive Engineer, PWD Divisional Office & State Treasury DDO',
    lab: 'PWD Highway Quality Control & NABL Materials Testing Sub-Division',
    qcObservations: [
      {
        obs: 'As per IRC guidelines, strength of CC / bituminous pavement shall be ascertained by cube & core cutting tests before final payment.',
        action: 'CC cubes cast and asphalt cores extracted; lab strength tested and found satisfactory.',
      },
      {
        obs: 'Minor longitudinal profile & gradient deviations observed against initial sanctioned estimate.',
        action: 'Deviations regularized and approved in the revised Work Done Estimate.',
      },
      {
        obs: 'Earthen / granular shoulders to be compacted along carriageway edges to protect pavement stability.',
        action: 'Full-width shoulders compacted and dressed as per technical specification.',
      },
    ],
  },
  RDPR: {
    name: 'Rural Development & Panchayat Raj (RDPR)',
    code: 'KA-RDPR',
    division: 'Panchayat Raj Engineering Division',
    officerTitle: 'Executive Engineer (PRED)',
    qcOfficerTitle: 'Deputy Executive Engineer (Vigilance & QC, RDPR)',
    superTitle: 'Chief Executive Officer, Zilla Panchayat',
    material1: 'Interlocking CC Pavers, Quarry Aggregates & Storm Water Precast Drain Bill',
    material2: 'Solar LED Streetlight Poles, LiFePO4 Batteries & Conduit Fitting Bill',
    authority: 'Chief Executive Officer, Zilla Panchayat (RDPR) & DDO',
    lab: 'RDPR Rural Engineering Quality Control Wing',
    qcObservations: [
      {
        obs: 'Core strength and thickness of CC interlocking road & side drains to be verified prior to RA bill pass.',
        action: 'Concrete cubes tested in ZP QC lab; thickness (150mm) verified and found within tolerance.',
      },
      {
        obs: 'Cross-drainage gradients and silt traps observed near village habitation junctions.',
        action: 'Additional hume pipe culverts and inspection chambers executed per approved estimate.',
      },
      {
        obs: 'Solar lighting pole foundation & earthing continuity required physical verification.',
        action: 'RCC foundation depth and GI earthing verified and recorded in Measurement Book.',
      },
    ],
  },
  HEALTH: {
    name: 'Department of Healthcare & Medical Services',
    code: 'KA-HLTH',
    division: 'Health Engineering & Medical Infrastructure Cell',
    officerTitle: 'Director of Medical Services & EE (Health)',
    qcOfficerTitle: 'Medical Infrastructure Quality & Biomedical Inspecting Officer',
    superTitle: 'Commissioner, Health & Family Welfare Services',
    material1: 'Modular ICU Medical Gas Pipeline, Oxygen Manifold & HEPA HVAC Equipment Bill',
    material2: 'Hospital Grade Epoxy Flooring, Diagnostic Radiology Shielding & Bed Head Units Bill',
    authority: 'Director of Medical Services & Health Treasury DDO',
    lab: 'Karnataka Health Systems Biomedical & Civil Quality Wing',
    qcObservations: [
      {
        obs: 'Pressure testing of copper medical gas pipelines & manifold joints required before hospital commissioning.',
        action: 'Pneumatic leak test at 1.5x working pressure passed with zero pressure drop over 24 hours.',
      },
      {
        obs: 'HEPA air changes per hour (ACH) and differential pressure in ICU block measured against NABH norms.',
        action: 'HVAC balancing completed; 12 ACH and positive pressure differential verified.',
      },
      {
        obs: 'Fire detection, anti-static flooring & backup DG changeover timing inspected.',
        action: 'Fire NOC checklist & 10-second AMF DG switchover test passed successfully.',
      },
    ],
  },
  FAMILY_WELFARE: {
    name: 'Department of Family Welfare & Child Nutrition',
    code: 'KA-FW',
    division: 'Family Welfare & MCH Infrastructure Division',
    officerTitle: 'Joint Director (Family Welfare Works)',
    qcOfficerTitle: 'District RCH & Maternal Facility Quality Inspector',
    superTitle: 'Mission Director (NHM / Family Welfare), Bengaluru',
    material1: 'Cold-Chain Vaccine Storage Units, Maternal Ward Cots & Sterilization Autoclave Bill',
    material2: 'Anganwadi Child-Safe Flooring, Water Purifier & Kitchen Modularization Bill',
    authority: 'Joint Director (Family Welfare) & Maternal Health DDO',
    lab: 'State Family Welfare Biomedical & Civil Safety Wing',
    qcObservations: [
      {
        obs: 'Vaccine ILR/deep freezer temperature holdover stability and dedicated stabilizer circuit checked.',
        action: '72-hour continuous thermal logger verified within +2°C to +8°C band.',
      },
      {
        obs: 'Sanitation, barrier-free ramp slope & potable RO drinking water output verified at PHC/Anganwadi.',
        action: 'Ramp gradient corrected to 1:12 and TDS water quality report certified safe.',
      },
      {
        obs: 'Non-toxic child-safe vinyl flooring & kitchen exhaust ventilation inspected.',
        action: 'Batch certificates verified and finishing items rectified prior to payment.',
      },
    ],
  },
  EDUCATION: {
    name: 'Department of School Education & Literacy',
    code: 'KA-EDU',
    division: 'Samagra Shiksha Civil & IT Works Division',
    officerTitle: 'Deputy Director of Public Instruction (DDPI)',
    qcOfficerTitle: 'Block Resource & Civil Quality Control Engineer',
    superTitle: 'Commissioner for Public Instruction, Karnataka',
    material1: 'Interactive 4K Smart Class Boards, STEM Robotics Kits & Solar UPS System Bill',
    material2: 'Dual Desk Benches, Science Lab Workstations & Fire-Retardant Roofing Bill',
    authority: 'Deputy Director of Public Instruction (DDPI) & Samagra Shiksha DDO',
    lab: 'State School Infrastructure & NABL Testing Wing',
    qcObservations: [
      {
        obs: 'RCC roof slab cube strength, reinforcement cover and classroom waterproofing tested before monsoon.',
        action: 'Core & ponding tests conducted; 100% waterproof compliance certified.',
      },
      {
        obs: 'Smart classroom interactive panel luminance, audio clarity and 4kVA solar UPS backup runtime checked.',
        action: 'OEM calibration certificate & 4-hour full load battery backup verified.',
      },
      {
        obs: 'Student seating ergonomics, separate toilet blocks and drinking water taps inspected.',
        action: 'All classroom furniture & sanitation fittings verified against SDMC handover list.',
      },
    ],
  },
  WATER: {
    name: 'Water Resources & Irrigation Department (WRD)',
    code: 'KA-WRD',
    division: 'Irrigation & Water Supply Division',
    officerTitle: 'Executive Engineer (WRD Division)',
    qcOfficerTitle: 'Deputy Executive Engineer (WRD Quality Control)',
    superTitle: 'Superintending Engineer, Command Area Circle',
    material1: 'DI K-9 Trunk Water Pipes, Gate Valves & HDPE Distribution Network Bill',
    material2: 'Submersible Centrifugal Pumps, SCADA Flow Meters & Chlorine Dosing Unit Bill',
    authority: 'Superintending Engineer (WRD) & Irrigation DDO',
    lab: 'WRD Hydraulic & Concrete Core Quality Testing Lab',
    qcObservations: [
      {
        obs: 'Hydrostatic field pressure test on laid DI K-9 & HDPE trunk mains required per CPHEEO norms.',
        action: 'Sectional hydro-testing at 1.5x working pressure completed and witnessed by QC wing.',
      },
      {
        obs: 'Canal CC lining thickness, contraction joint sealant and weep-hole spacing inspected.',
        action: 'Ultrasonic pulse velocity & core checks confirmed M-25 grade lining thickness.',
      },
      {
        obs: 'Overhead tank staging reinforcement, SCADA flow telemetry & pump efficiency curves checked.',
        action: 'Factory test certificates and SCADA calibration logs verified and approved.',
      },
    ],
  },
  AGRICULTURE: {
    name: 'Department of Agriculture & Farmers Welfare',
    code: 'KA-AGRI',
    division: 'Watershed & Agricultural Engineering Division',
    officerTitle: 'Joint Director of Agriculture (JDA)',
    qcOfficerTitle: 'Agricultural Engineering Quality & Audit Inspector',
    superTitle: 'Director of Agriculture, Karnataka',
    material1: 'Cold Storage Insulated PUF Panels, Refrigeration Compressors & Digital Weighbridge Bill',
    material2: 'Soil NPK Spectrophotometers, HDPE Farm Pond Geomembrane & Drip Irrigation Kits Bill',
    authority: 'Joint Director of Agriculture (JDA) & Krishi DDO',
    lab: 'State Agricultural Engineering & Quality Certification Wing',
    qcObservations: [
      {
        obs: 'Cold storage chamber PUF panel density, vapour barrier sealing and pull-down cooling time inspected.',
        action: 'Thermal imaging & 4-hour pull-down test to 2°C verified without thermal bridging.',
      },
      {
        obs: 'Farm pond 500-micron HDPE geomembrane weld seams & bund compaction density tested.',
        action: 'Vacuum-box seam testing & Proctor density (>95%) passed satisfactorily.',
      },
      {
        obs: 'Soil lab NPK spectrophotometer calibration and digital weighbridge Legal Metrology stamp checked.',
        action: 'NABL traceable calibration & Weights/Measures verification certificate attached.',
      },
    ],
  },
};

export function getDeptMeta(departmentId) {
  return DEPT_DISPLAY[departmentId] || DEPT_DISPLAY.PWD;
}

export function toIndianRupees(lakhs) {
  const rupees = Math.round(Number(lakhs || 0) * 100000);
  return rupees.toLocaleString('en-IN');
}

export function buildOfficialGovRecords(project) {
  const deptId = project?.department || 'PWD';
  const meta = getDeptMeta(deptId);
  const codeBase = (project?.id || 'PRJ-KA-01').replace(/[^A-Z0-9-]/gi, '').toUpperCase();
  const utilized = Number(project?.utilizedLakhs || 0);
  const budget = Number(project?.budgetLakhs || 100);
  const effectiveSpend = utilized > 0 ? utilized : Math.round(budget * 0.45 * 10) / 10;
  const progressPct = Number(project?.progress || 0);
  const isCompleted = progressPct >= 100 || project?.status === 'Completed';
  const isDelayed = project?.status === 'Delayed';
  const isInspected = Boolean(project?.lastInspection) || progressPct > 0;

  const sanctionDate =
    project?.sanctionDate ||
    (isCompleted ? '2024-11-20' : isDelayed ? '2025-04-10' : '2025-07-15');
  const startDate =
    project?.startDate ||
    (isCompleted ? '2024-12-15' : isDelayed ? '2025-05-01' : '2025-08-01');
  const expectedCompletionDate =
    project?.expectedCompletionDate ||
    (isCompleted ? '2026-05-31' : isDelayed ? '2026-09-30' : '2027-03-31');
  const actualCompletionDate =
    project?.actualCompletionDate || (isCompleted ? '2026-06-10' : '');
  const inspectionDate = project?.lastInspection || (isCompleted ? actualCompletionDate : '2026-12-02');

  const districtLabel = project?.districtName || 'Belagavi';
  const distCode = districtLabel.slice(0, 3).toUpperCase();
  const ra1Amount = Math.round(effectiveSpend * 0.58 * 10) / 10;
  const ra2Amount = Math.round((effectiveSpend - ra1Amount) * 10) / 10;
  const mat1Amount = Math.round(effectiveSpend * 0.34 * 10) / 10;
  const mat2Amount = Math.round(effectiveSpend * 0.21 * 10) / 10;

  const verifiedBills = [
    {
      id: `VFB-${codeBase}-01`,
      billNo: `KHJ2/${meta.code}/${distCode}/2026-RA01`,
      treasuryToken: `GOK-DDO-${codeBase.slice(-6)}-881`,
      title: `1st RA Treasury Verified Running Bill (Passed for Payment)`,
      amountLakhs: ra1Amount,
      approvedBy: meta.authority,
      digitalSeal: 'Digitally Signed • Khajane-II (Govt. of Karnataka)',
      uploadedAt: '2026-10-18',
      note: `Verified measurement book entries & GST invoice match for ${districtLabel} work. Passed by DDO.`,
      status: 'GOVT APPROVED • PAID',
      kind: 'verified_bill',
      docTemplate: 'bill',
    },
    {
      id: `VFB-${codeBase}-02`,
      billNo: `KHJ2/${meta.code}/${distCode}/2026-RA02`,
      treasuryToken: `GOK-DDO-${codeBase.slice(-6)}-942`,
      title: `2nd RA Milestone Audit & Finance Cleared Bill`,
      amountLakhs: ra2Amount > 0 ? ra2Amount : Math.round(budget * 0.15 * 10) / 10,
      approvedBy: meta.authority,
      digitalSeal: 'Digitally Signed • Khajane-II (Govt. of Karnataka)',
      uploadedAt: inspectionDate,
      note: `Field progress (${progressPct || 65}%) audited against e-Procurement BOQ schedule.`,
      status: 'GOVT APPROVED • PASSED',
      kind: 'verified_bill',
      docTemplate: 'bill',
    },
  ];

  const materialBills = [
    {
      id: `MAT-${codeBase}-01`,
      billNo: `EPROC/${meta.code}/MAT/2026-401`,
      treasuryToken: `GSTIN-29AAACG-${codeBase.slice(-4)}`,
      title: meta.material1,
      amountLakhs: mat1Amount,
      approvedBy: `${meta.lab} & Store Verification Officer`,
      digitalSeal: 'e-Procurement Material Quality Cleared (GOK)',
      uploadedAt: '2026-10-05',
      note: 'Batch quality test passed, e-Way Bill & GST e-Invoice reconciled at site store.',
      status: 'MATERIAL VERIFIED',
      kind: 'material_bill',
      docTemplate: 'bill',
    },
    {
      id: `MAT-${codeBase}-02`,
      billNo: `EPROC/${meta.code}/MAT/2026-418`,
      treasuryToken: `GSTIN-29AAACG-${codeBase.slice(-4)}B`,
      title: meta.material2,
      amountLakhs: mat2Amount,
      approvedBy: `${meta.lab} & Junior Engineer`,
      digitalSeal: 'e-Procurement Material Quality Cleared (GOK)',
      uploadedAt: inspectionDate,
      note: 'Site delivery challan & Stock Register folio verified during physical inspection.',
      status: 'MATERIAL VERIFIED',
      kind: 'material_bill',
      docTemplate: 'bill',
    },
  ];

  const certificates = [
    {
      id: `CERT-${codeBase}-WO`,
      certNo: project?.sanctionOrder || `GO/${meta.code}/${distCode}/2026-WO`,
      outwardNo: `EE/${meta.code}/${distCode}/TC/${codeBase.slice(-4)}`,
      title: `Government Work Order & Expenditure Sanction (${project?.sanctionOrder || codeBase})`,
      issuedBy: `${meta.officerTitle}, ${meta.division}, ${districtLabel}`,
      digitalSeal: 'System Generated & Authorized • e-Procurement Govt. of Karnataka',
      uploadedAt: sanctionDate,
      note: `Confirms government approval on ${sanctionDate}, start date ${startDate}, target completion ${expectedCompletionDate}, and outlay Rs. ${toIndianRupees(budget)}/-`,
      status: 'WORK ORDER ISSUED',
      kind: 'certificate',
      docTemplate: 'work_order',
    },
    {
      id: `CERT-${codeBase}-UC`,
      certNo: `GFR-12C/${meta.code}/${distCode}/2026`,
      billRefs: verifiedBills.map((b) => `${b.billNo} (Dt. ${b.uploadedAt})`),
      title: `Utilization Certificate (FORM GFR 12-C — Rule 239)`,
      issuedBy: `${meta.officerTitle} / DDO, ${meta.name}`,
      digitalSeal: 'Countersigned by ZEO / DDO / DI • General Financial Rules',
      uploadedAt: inspectionDate,
      note: `Financial confirmation that Rs. ${toIndianRupees(effectiveSpend)}/- out of Rs. ${toIndianRupees(budget)}/- sanctioned grant was utilized for the approved work.`,
      status: 'FUNDS UTILIZATION CERTIFIED',
      kind: 'certificate',
      docTemplate: 'gfr12c',
    },
  ];

  if (isInspected) {
    certificates.push({
      id: `CERT-${codeBase}-QC`,
      certNo: `QCIR/${meta.code}/${distCode}/2026-119`,
      title: `Quality Control Inspection & Action Taken Certificate`,
      issuedBy: `${meta.qcOfficerTitle}, ${districtLabel}`,
      digitalSeal: `Inspected & Verified • ${meta.lab}`,
      uploadedAt: inspectionDate,
      note: `Confirms field inspection conducted by authorized QC officer on ${inspectionDate} with all observations resolved.`,
      status: 'INSPECTED & QC PASSED',
      kind: 'certificate',
      docTemplate: 'inspection',
      observations: meta.qcObservations,
    });
  }

  if (isCompleted) {
    certificates.push({
      id: `CERT-${codeBase}-CC`,
      certNo: `CC/${meta.code}/${distCode}/2026-COMP`,
      title: `Final Work Completion Certificate (100% Sanctioned Plan)`,
      issuedBy: `${meta.officerTitle}, ${meta.name}, ${districtLabel}`,
      digitalSeal: 'Physically Completed & Defect-Free • Handover Approved',
      uploadedAt: actualCompletionDate || inspectionDate,
      note: `Certifies physical completion on ${actualCompletionDate || inspectionDate} strictly according to sanctioned plan and agreement specifications.`,
      status: 'COMPLETED • CERTIFIED',
      kind: 'certificate',
      docTemplate: 'completion',
    });
  }

  return { verifiedBills, materialBills, certificates };
}
