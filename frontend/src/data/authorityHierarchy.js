// Complete 31-District Karnataka Hierarchy & Level-Based Projects for MahitiSetu
// Supports Department -> District -> Taluka -> Gram Panchayat cascading selection
import { buildOfficialGovRecords } from '../utils/govDocGenerator.js';

export const AUTHORITY_DEPARTMENTS = [
  {
    id: 'PWD',
    name: 'Public Works Department (PWD)',
    shortName: 'PWD',
    code: 'DEPT-PWD-01',
    description: 'State highways, major district roads, bridges, flyovers, and public buildings.',
    accent: '#0284c7',
    bg: '#e0f2fe',
  },
  {
    id: 'RDPR',
    name: 'Rural Development & Panchayat Raj (RDPR)',
    shortName: 'Rural Dev / RDPR',
    code: 'DEPT-RDPR-02',
    description: 'Gram Panchayat roads, village drainage, rural connectivity, and local civic works.',
    accent: '#15803d',
    bg: '#dcfce7',
  },
  {
    id: 'HEALTH',
    name: 'Healthcare & Medical Services',
    shortName: 'Health',
    code: 'DEPT-HLTH-03',
    description: 'District hospitals, taluk medical centers, trauma wards, and diagnostic infrastructure.',
    accent: '#dc2626',
    bg: '#fee2e2',
  },
  {
    id: 'FAMILY_WELFARE',
    name: 'Family Welfare & Child Nutrition',
    shortName: 'Family Welfare',
    code: 'DEPT-FW-04',
    description: 'Maternal health networks, Primary Health Centres (PHCs), Anganwadi & nutrition blocks.',
    accent: '#be185d',
    bg: '#fce7f3',
  },
  {
    id: 'EDUCATION',
    name: 'School Education & Literacy',
    shortName: 'Education',
    code: 'DEPT-EDU-05',
    description: 'Government schools, smart classrooms, STEM labs, libraries, and hostel infrastructure.',
    accent: '#7c3aed',
    bg: '#ede9fe',
  },
  {
    id: 'WATER',
    name: 'Water Resources & Irrigation (WRD)',
    shortName: 'Water Resources',
    code: 'DEPT-WRD-06',
    description: 'Canal lining, lift irrigation pipelines, Jal Jeevan Mission tanks, and check dams.',
    accent: '#0891b2',
    bg: '#cffafe',
  },
  {
    id: 'AGRICULTURE',
    name: 'Agriculture & Farmers Welfare',
    shortName: 'Agriculture',
    code: 'DEPT-AGRI-07',
    description: 'Raitha Samparka Kendras, cold storage godowns, soil labs, drip irrigation, and mandis.',
    accent: '#ca8a04',
    bg: '#fef9c3',
  },
];

const RAW_31_DISTRICTS = [
  { id: 'bagalkote', name: 'Bagalkote', taluks: ['Bagalkote', 'Badami', 'Jamkhandi', 'Mudhol'] },
  { id: 'ballari', name: 'Ballari', taluks: ['Ballari', 'Sandur', 'Siruguppa', 'Kampli'] },
  { id: 'belagavi', name: 'Belagavi', taluks: ['Belagavi Urban', 'Belagavi Rural', 'Gokak', 'Chikkodi', 'Athani'] },
  { id: 'bengaluru-rural', name: 'Bengaluru Rural', taluks: ['Devanahalli', 'Doddaballapura', 'Hosakote', 'Nelamangala'] },
  { id: 'bengaluru-urban', name: 'Bengaluru Urban', taluks: ['Yelahanka', 'Anekal', 'Bengaluru North', 'Bengaluru South'] },
  { id: 'bidar', name: 'Bidar', taluks: ['Bidar', 'Basavakalyan', 'Bhalki', 'Humnabad'] },
  { id: 'chamarajanagar', name: 'Chamarajanagar', taluks: ['Chamarajanagar', 'Gundlupet', 'Kollegal', 'Yelandur'] },
  { id: 'chikkaballapura', name: 'Chikkaballapura', taluks: ['Chikkaballapura', 'Chintamani', 'Gauribidanur', 'Bagepalli'] },
  { id: 'chikkamagaluru', name: 'Chikkamagaluru', taluks: ['Chikkamagaluru', 'Kadur', 'Koppa', 'Mudigere'] },
  { id: 'chitradurga', name: 'Chitradurga', taluks: ['Chitradurga', 'Challakere', 'Hiriyur', 'Hosadurga'] },
  { id: 'dakshina-kannada', name: 'Dakshina Kannada', taluks: ['Mangaluru', 'Bantwal', 'Belthangady', 'Puttur', 'Sullia'] },
  { id: 'davanagere', name: 'Davanagere', taluks: ['Davanagere', 'Harihara', 'Channagiri', 'Honnali'] },
  { id: 'dharwad', name: 'Dharwad', taluks: ['Hubballi Rural', 'Dharwad', 'Kalghatgi', 'Kundgol'] },
  { id: 'gadag', name: 'Gadag', taluks: ['Gadag', 'Mundargi', 'Nargund', 'Ron'] },
  { id: 'hassan', name: 'Hassan', taluks: ['Hassan', 'Arsikere', 'Belur', 'Channarayapatna'] },
  { id: 'haveri', name: 'Haveri', taluks: ['Haveri', 'Byadgi', 'Ranebennur', 'Savanur'] },
  { id: 'kalaburagi', name: 'Kalaburagi', taluks: ['Kalaburagi', 'Aland', 'Chincholi', 'Sedam'] },
  { id: 'kodagu', name: 'Kodagu', taluks: ['Madikeri', 'Somwarpet', 'Virajpet'] },
  { id: 'kolar', name: 'Kolar', taluks: ['Kolar', 'Bangarapet', 'Malur', 'Mulbagal'] },
  { id: 'koppal', name: 'Koppal', taluks: ['Koppal', 'Gangavathi', 'Kushtagi', 'Yelburga'] },
  { id: 'mandya', name: 'Mandya', taluks: ['Mandya', 'Maddur', 'Malavalli', 'Srirangapatna'] },
  { id: 'mysuru', name: 'Mysuru', taluks: ['Mysuru', 'Nanjangud', 'Hunsur', 'T. Narasipura'] },
  { id: 'raichur', name: 'Raichur', taluks: ['Raichur', 'Devadurga', 'Lingsugur', 'Sindhanur'] },
  { id: 'ramanagara', name: 'Ramanagara', taluks: ['Ramanagara', 'Channapatna', 'Kanakapura', 'Magadi'] },
  { id: 'shivamogga', name: 'Shivamogga', taluks: ['Shivamogga', 'Bhadravathi', 'Sagar', 'Shikaripura'] },
  { id: 'tumakuru', name: 'Tumakuru', taluks: ['Tumakuru', 'Gubbi', 'Kunigal', 'Sira', 'Tiptur'] },
  { id: 'udupi', name: 'Udupi', taluks: ['Udupi', 'Karkala', 'Kundapura', 'Brahmavara'] },
  { id: 'uttara-kannada', name: 'Uttara Kannada', taluks: ['Karwar', 'Sirsi', 'Kumta', 'Bhatkal'] },
  { id: 'vijayanagara', name: 'Vijayanagara', taluks: ['Hosapete', 'Hagaribommanahalli', 'Harapanahalli', 'Kudligi'] },
  { id: 'vijayapura', name: 'Vijayapura', taluks: ['Vijayapura', 'Basavana Bagewadi', 'Indi', 'Sindagi'] },
  { id: 'yadgir', name: 'Yadgir', taluks: ['Yadgir', 'Shahapur', 'Shorapur'] },
];

export const JURISDICTION_HIERARCHY = RAW_31_DISTRICTS.map((d) => ({
  id: d.id,
  name: d.name,
  taluks: d.taluks.map((tName) => {
    const tId = `${d.id}-${tName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return {
      id: tId,
      name: tName,
      gramPanchayats: [
        { id: `gp-${tId}-central`, name: `${tName} Central Gram Panchayat` },
        { id: `gp-${tId}-north`, name: `${tName} North Gram Panchayat` },
        { id: `gp-${tId}-south`, name: `${tName} Rural Gram Panchayat` },
      ],
    };
  }),
}));

const DEPT_PROJECT_TEMPLATES = {
  PWD: {
    district: (dName) => `${dName} District 4-Lane Ring Road & Major Flyover Corridor`,
    taluka: (tName) => `${tName} Taluk Main Road Widening & Culvert Strengthening`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Village CC Road & Storm Water Drain`,
  },
  RDPR: {
    district: (dName) => `${dName} District Rural Connectivity & Panchayat Bhavan Modernization`,
    taluka: (tName) => `${tName} Taluk Rural Market & Internal Road Package`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Internal Cross-Roads & Solar Streetlights`,
  },
  HEALTH: {
    district: (dName) => `${dName} District Super-Specialty Trauma & Medical Care Block`,
    taluka: (tName) => `${tName} Taluk General Hospital Diagnostic & OPD Wing`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Medical Sub-Center Upgrade`,
  },
  FAMILY_WELFARE: {
    district: (dName) => `${dName} District Maternal & Neonatal ICU Complex`,
    taluka: (tName) => `${tName} Taluk PHC Maternal Ward & Immunization Hub`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Anganwadi & Nutrition Center`,
  },
  EDUCATION: {
    district: (dName) => `${dName} District Model Govt PU College & STEM Hub`,
    taluka: (tName) => `${tName} Taluk Govt High School Smart Classrooms & Lab`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Govt School Compound Wall & 3 Classrooms`,
  },
  WATER: {
    district: (dName) => `${dName} Multi-Village Bulk Water Supply & Treatment Grid`,
    taluka: (tName) => `${tName} Taluk Jal Jeevan Mission Trunk Pipeline`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Overhead Water Tank (50,000L) & Tap Connections`,
  },
  AGRICULTURE: {
    district: (dName) => `${dName} District Agro-Processing Hub, Soil Testing Lab & Cold Storage`,
    taluka: (tName) => `${tName} Taluk Raitha Samparka Kendra & Seed Warehouse`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Farm Pond, Watershed Bund & Micro-Irrigation Unit`,
  },
};

export function resolveUserDepartmentId(user) {
  if (!user) return '';
  if (user.departmentId && AUTHORITY_DEPARTMENTS.some((d) => d.id === user.departmentId)) {
    return user.departmentId;
  }

  const rawId = typeof user.department === 'string' ? user.department : user.department?._id || '';
  const idMap = {
    '6650a12b3c4d5e6f7a8b9c01': 'PWD',
    '6650a12b3c4d5e6f7a8b9c02': 'HEALTH',
    '6650a12b3c4d5e6f7a8b9c03': 'FAMILY_WELFARE',
    '6650a12b3c4d5e6f7a8b9c04': 'EDUCATION',
    '6650a12b3c4d5e6f7a8b9c05': 'WATER',
    '6650a12b3c4d5e6f7a8b9c06': 'RDPR',
    '6650a12b3c4d5e6f7a8b9c07': 'AGRICULTURE',
  };
  if (rawId && idMap[rawId]) return idMap[rawId];

  const text = [
    user.department?.code,
    user.department?.name,
    typeof user.department === 'string' ? user.department : '',
    user.designation,
  ]
    .filter(Boolean)
    .join(' ')
    .toUpperCase();

  if (text.includes('PWD') || text.includes('PUBLIC WORKS') || text.includes('HIGHWAY')) return 'PWD';
  if (text.includes('RDPR') || text.includes('RURAL') || text.includes('PANCHAYAT')) return 'RDPR';
  if (text.includes('KA-FW') || text.includes('FAMILY WELFARE')) return 'FAMILY_WELFARE';
  if (text.includes('HLTH') || text.includes('HEALTH') || text.includes('MEDICAL')) return 'HEALTH';
  if (text.includes('EDU') || text.includes('SCHOOL') || text.includes('LITERACY')) return 'EDUCATION';
  if (text.includes('WRD') || text.includes('WSS') || text.includes('WATER') || text.includes('IRRIGATION')) return 'WATER';
  if (text.includes('AGRI') || text.includes('AGRICULTURE') || text.includes('FARMER')) return 'AGRICULTURE';
  return '';
}

export const DEPT_SITE_PHOTOS = {
  PWD: '/images/sites/pwd_highway_flyover.jpg',
  RDPR: '/images/sites/rdpr_rural_jjm_road.jpg',
  HEALTH: '/images/sites/health_hospital_wing.jpg',
  FAMILY_WELFARE: '/images/sites/family_welfare_phc.jpg',
  EDUCATION: '/images/sites/education_smart_school.jpg',
  WATER: '/images/sites/water_canal_irrigation.jpg',
  AGRICULTURE: '/images/sites/agriculture_cold_storage.jpg',
};

const DEPT_SECONDARY_SITE_PHOTOS = {
  PWD: '/images/sites/pwd_brts_corridor.jpg',
  RDPR: '/images/sites/water_canal_irrigation.jpg',
  HEALTH: '/images/sites/family_welfare_phc.jpg',
  FAMILY_WELFARE: '/images/sites/health_hospital_wing.jpg',
  EDUCATION: '/documents/govt_inspection_report_belagavi.svg',
  WATER: '/documents/evidence_canal_leakage.svg',
  AGRICULTURE: '/images/sites/water_canal_irrigation.jpg',
};

const getProjectCoords = (project, extraShift = 0) => {
  const seed = `${project?.id || 'KA'}-${project?.districtId || 'belagavi'}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  }
  const latOffset = ((hash % 90) - 45) * 0.0011 + extraShift * 0.0024;
  const lngOffset = (((Math.floor(hash / 7)) % 90) - 45) * 0.0011 + extraShift * 0.0019;
  const lat = (15.8497 + latOffset).toFixed(4);
  const lng = (74.4977 + lngOffset).toFixed(4);
  return `${lat}° N, ${lng}° E`;
};

export function getDefaultPhotosForProject(project) {
  const deptId = project?.department || 'PWD';
  const idStr = String(project?.id || '');
  const isSecondary =
    /DIST-02|GP-02|-02$/i.test(idStr) ||
    project?.status === 'Delayed' ||
    Boolean(project?.discrepancyFlag);

  const primaryUrl = isSecondary
    ? DEPT_SECONDARY_SITE_PHOTOS[deptId] || '/images/sites/pwd_brts_corridor.jpg'
    : DEPT_SITE_PHOTOS[deptId] || DEPT_SITE_PHOTOS.PWD;

  let secondaryUrl;
  if (deptId === 'WATER' && primaryUrl !== '/documents/evidence_canal_leakage.svg') {
    secondaryUrl = '/documents/evidence_canal_leakage.svg';
  } else if (
    (deptId === 'PWD' || deptId === 'RDPR') &&
    (project?.status === 'Delayed' || project?.discrepancyFlag)
  ) {
    secondaryUrl = '/documents/evidence_road_cracks_belagavi.svg';
  } else if (primaryUrl !== '/documents/govt_inspection_report_belagavi.svg') {
    secondaryUrl = '/documents/govt_inspection_report_belagavi.svg';
  } else {
    secondaryUrl = '/documents/govt_sanction_order_karnataka.svg';
  }

  const dateStr = project?.lastInspection || '2026-12-02';
  const distName = project?.districtName || 'Belagavi';
  const primaryCaption =
    project?.status === 'Delayed' || project?.discrepancyFlag
      ? `Site Inspection & Arterial Upgrade Photo (${distName}) — ${project?.title || 'Development Work'}`
      : `Site Progress Photo (${distName}) — ${project?.title || 'Development Work'}`;
  const secondaryCaption =
    secondaryUrl === '/documents/evidence_road_cracks_belagavi.svg'
      ? `Flagged Pavement Quality & Material Verification Plate — ${project?.id || 'KA-WORK'}`
      : secondaryUrl === '/documents/evidence_canal_leakage.svg'
      ? `Canal Lining Inspection & Structural Evidence Plate — ${project?.id || 'KA-WORK'}`
      : `Quality & Inspection Verification Plate — ${project?.id || 'KA-WORK'}`;

  return [
    {
      id: `PHO-${project?.id || 'KA'}-1`,
      caption: primaryCaption,
      gps: getProjectCoords(project, 0),
      uploadedAt: dateStr,
      url: primaryUrl,
    },
    {
      id: `PHO-${project?.id || 'KA'}-2`,
      caption: secondaryCaption,
      gps: getProjectCoords(project, 1),
      uploadedAt: dateStr,
      url: secondaryUrl,
    },
  ];
}

export function getProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId }) {
  const attachDocs = (items) =>
    items.map((p) => {
      const budgetLakhs = Number(p.budgetLakhs || 0);
      const utilizedLakhs = Number(p.utilizedLakhs || 0);
      const tenderLakhs =
        p.tenderLakhs !== undefined
          ? Number(p.tenderLakhs)
          : Math.round(budgetLakhs * 0.95 * 10) / 10;
      const remainingLakhs = Math.max(0, Math.round((budgetLakhs - utilizedLakhs) * 10) / 10);
      const isCompleted = p.status === 'Completed' || Number(p.progress || 0) >= 100;
      const isDelayed = p.status === 'Delayed';

      // Maintain at least 12-18 months gap between start date and stipulated target completion date
      const sanctionDate =
        p.sanctionDate ||
        (isCompleted ? '2024-11-15' : isDelayed ? '2025-04-10' : '2025-08-15');
      const startDate =
        p.startDate ||
        (isCompleted ? '2024-12-10' : isDelayed ? '2025-05-01' : '2025-09-01');
      const expectedCompletionDate =
        p.expectedCompletionDate ||
        (isCompleted ? '2026-06-30' : isDelayed ? '2026-09-30' : '2027-02-28');
      const actualCompletionDate =
        p.actualCompletionDate || (isCompleted ? '2026-11-28' : '');

      const enriched = {
        ...p,
        tenderLakhs,
        remainingLakhs,
        sanctionDate,
        startDate,
        expectedCompletionDate,
        actualCompletionDate,
      };
      const govDocs = buildOfficialGovRecords(enriched);

      return {
        ...enriched,
        photos: p.photos || getDefaultPhotosForProject(enriched),
        verifiedBills: p.verifiedBills || govDocs.verifiedBills,
        materialBills: p.materialBills || govDocs.materialBills,
        certificates: p.certificates || govDocs.certificates,
      };
    });

  if (!departmentId) return [];
  const tpl = DEPT_PROJECT_TEMPLATES[departmentId] || DEPT_PROJECT_TEMPLATES.PWD;

  // Statewide view across all 31 districts for the selected department
  if (!districtId || districtId === 'ALL') {
    const allDistrictWorks = [];
    JURISDICTION_HIERARCHY.forEach((d, idx) => {
      const codePrefix = d.id.slice(0, 3).toUpperCase();
      allDistrictWorks.push(
        {
          id: `PRJ-${codePrefix}-${departmentId}-01`,
          title: tpl.district(d.name),
          department: departmentId,
          districtId: d.id,
          districtName: d.name,
          level: 'district',
          scale: 'Major Infrastructure',
          budgetLakhs: 4800 + (idx % 6) * 650,
          utilizedLakhs: 3100 + (idx % 5) * 480,
          contractor: 'Karnataka State Infra Consortium',
          status: idx % 5 === 4 ? 'Completed' : 'In Progress',
          progress: idx % 5 === 4 ? 100 : 62 + (idx % 5) * 7,
          sanctionOrder: `GO/${departmentId}/${codePrefix}/2026-${101 + idx}`,
          lastInspection: '2026-12-02',
          grievancesCount: idx % 3,
          discrepancyFlag: false,
          auditNotes: 'Quarterly quality core-cut & structural audit passed.',
        },
        {
          id: `PRJ-${codePrefix}-${departmentId}-02`,
          title: tpl.taluka(d.taluks?.[0]?.name || d.name),
          department: departmentId,
          districtId: d.id,
          districtName: d.name,
          talukaId: d.taluks?.[0]?.id,
          level: 'taluka',
          scale: 'Regional Development Work',
          budgetLakhs: 950 + (idx % 4) * 220,
          utilizedLakhs: 640 + (idx % 4) * 140,
          contractor: `${d.name} Divisional Works Ltd.`,
          status: idx % 4 === 1 ? 'Delayed' : 'In Progress',
          progress: 55 + (idx % 4) * 9,
          sanctionOrder: `GO/${departmentId}/${codePrefix}/2025-${204 + idx}`,
          lastInspection: '2026-11-24',
          grievancesCount: idx % 4 === 1 ? 2 : 1,
          discrepancyFlag: idx % 4 === 1,
          auditNotes:
            idx % 4 === 1
              ? '3rd RA Bill flagged for material quantity verification.'
              : 'Field verification and material bills up to date.',
        }
      );
    });
    return attachDocs(allDistrictWorks);
  }

  const district = JURISDICTION_HIERARCHY.find((d) => d.id === districtId);
  if (!district) return [];

  const taluk = district.taluks.find((t) => t.id === talukaId);
  const gp = taluk?.gramPanchayats.find((g) => g.id === gramPanchayatId);
  const codePrefix = district.id.slice(0, 3).toUpperCase();

  if (gp) {
    return attachDocs([
      {
        id: `PRJ-${codePrefix}-${departmentId}-${gp.id.toUpperCase()}-01`,
        title: tpl.gp(gp.name),
        department: departmentId,
        districtId,
        districtName: district.name,
        talukaId,
        gramPanchayatId,
        level: 'gram_panchayat',
        scale: 'Local / Micro Work',
        budgetLakhs: 38.5,
        utilizedLakhs: 26.4,
        contractor: `${district.name} Gramin Civil Works`,
        status: 'In Progress',
        progress: 68,
        sanctionOrder: `GP/${codePrefix}/${departmentId}/2026-14`,
        lastInspection: '2026-12-03',
        grievancesCount: 1,
        discrepancyFlag: false,
        auditNotes: 'Site inspection completed; material quality verified.',
      },
      {
        id: `PRJ-${codePrefix}-${departmentId}-${gp.id.toUpperCase()}-02`,
        title: `${gp.name.replace(' Gram Panchayat', '')} Community Hall & Drainage Repair`,
        department: departmentId,
        districtId,
        districtName: district.name,
        talukaId,
        gramPanchayatId,
        level: 'gram_panchayat',
        scale: 'Local / Micro Work',
        budgetLakhs: 24.0,
        utilizedLakhs: 22.8,
        contractor: 'Sahyadri Local Contractors',
        status: 'Completed',
        progress: 100,
        sanctionOrder: `GP/${codePrefix}/${departmentId}/2026-06`,
        lastInspection: '2026-11-29',
        grievancesCount: 0,
        discrepancyFlag: false,
        auditNotes: 'Final measurement book (MB) verified by Junior Engineer.',
      },
    ]);
  }

  if (taluk) {
    return attachDocs([
      {
        id: `PRJ-${codePrefix}-${departmentId}-${taluk.id.toUpperCase()}-01`,
        title: tpl.taluka(taluk.name),
        department: departmentId,
        districtId,
        districtName: district.name,
        talukaId,
        level: 'taluka',
        scale: 'Local / Micro Work',
        budgetLakhs: 145.0,
        utilizedLakhs: 98.5,
        contractor: `${taluk.name} Infra & Builders`,
        status: 'In Progress',
        progress: 68,
        sanctionOrder: `TP/${codePrefix}/${departmentId}/2026-21`,
        lastInspection: '2026-12-01',
        grievancesCount: 1,
        discrepancyFlag: false,
        auditNotes: 'Covers multiple Gram Panchayats in the taluk.',
      },
    ]);
  }

  // District Level Major Infrastructure
  return attachDocs([
    {
      id: `PRJ-${codePrefix}-${departmentId}-DIST-01`,
      title: tpl.district(district.name),
      department: departmentId,
      districtId,
      districtName: district.name,
      level: 'district',
      scale: 'Major Infrastructure',
      budgetLakhs: 8600,
      utilizedLakhs: 6020,
      contractor: 'Karnataka State Infra Consortium',
      status: 'In Progress',
      progress: 70,
      sanctionOrder: `GO/${departmentId}/${codePrefix}/2025-114`,
      lastInspection: '2026-12-02',
      grievancesCount: 2,
      discrepancyFlag: false,
      auditNotes: 'Quarterly quality core-cut & structural audit passed.',
    },
    {
      id: `PRJ-${codePrefix}-${departmentId}-DIST-02`,
      title: `${district.name} Regional Works & Arterial Infrastructure Upgrade`,
      department: departmentId,
      districtId,
      districtName: district.name,
      level: 'district',
      scale: 'Major Infrastructure',
      budgetLakhs: 5400,
      utilizedLakhs: 4480,
      contractor: 'KNR & Associates JV',
      status: 'Delayed',
      progress: 81,
      sanctionOrder: `GO/${departmentId}/${codePrefix}/2024-089`,
      lastInspection: '2026-11-18',
      grievancesCount: 3,
      discrepancyFlag: true,
      auditNotes: '3rd RA Bill flagged for material quantity verification.',
    },
  ]);
}
