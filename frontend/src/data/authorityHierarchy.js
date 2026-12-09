// Complete 31-District Karnataka Hierarchy & Level-Based Projects for MahitiSetu
// Supports Department -> District -> Taluka -> Gram Panchayat cascading selection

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
    name: 'Health & Family Welfare',
    shortName: 'Health',
    code: 'DEPT-HLTH-03',
    description: 'District hospitals, taluk medical centers, PHCs, and diagnostic infrastructure.',
    accent: '#dc2626',
    bg: '#fee2e2',
  },
  {
    id: 'EDUCATION',
    name: 'School Education & Literacy',
    shortName: 'Education',
    code: 'DEPT-EDU-04',
    description: 'Government schools, smart classrooms, labs, and Anganwadi/mid-day meal infra.',
    accent: '#7c3aed',
    bg: '#ede9fe',
  },
  {
    id: 'WATER',
    name: 'Water Supply & Sanitation',
    shortName: 'Water Supply',
    code: 'DEPT-WSS-05',
    description: 'Jal Jeevan Mission pipelines, overhead tanks, borewells, and sewage treatment.',
    accent: '#0891b2',
    bg: '#cffafe',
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
    district: (dName) => `${dName} District Super-Specialty Trauma & Maternal Care Block`,
    taluka: (tName) => `${tName} Taluk General Hospital Diagnostic & OPD Wing`,
    gp: (gpName) => `${gpName.replace(' Gram Panchayat', '')} Primary Health Sub-Center Upgrade`,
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
};

export function getProjectsForJurisdiction({ departmentId, districtId, talukaId, gramPanchayatId }) {
  const district = JURISDICTION_HIERARCHY.find((d) => d.id === districtId);
  if (!district || !departmentId) return [];

  const taluk = district.taluks.find((t) => t.id === talukaId);
  const gp = taluk?.gramPanchayats.find((g) => g.id === gramPanchayatId);
  const tpl = DEPT_PROJECT_TEMPLATES[departmentId] || DEPT_PROJECT_TEMPLATES.PWD;
  const codePrefix = district.id.slice(0, 3).toUpperCase();

  if (gp) {
    return [
      {
        id: `PRJ-${codePrefix}-GP-01`,
        title: tpl.gp(gp.name),
        department: departmentId,
        districtId,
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
        id: `PRJ-${codePrefix}-GP-02`,
        title: `${gp.name.replace(' Gram Panchayat', '')} Community Hall & Drainage Repair`,
        department: departmentId,
        districtId,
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
    ];
  }

  if (taluk) {
    return [
      {
        id: `PRJ-${codePrefix}-TLK-01`,
        title: tpl.taluka(taluk.name),
        department: departmentId,
        districtId,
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
    ];
  }

  // District Level Major Infrastructure
  return [
    {
      id: `PRJ-${codePrefix}-DIST-01`,
      title: tpl.district(district.name),
      department: departmentId,
      districtId,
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
      id: `PRJ-${codePrefix}-DIST-02`,
      title: `${district.name} Major Bridge & Arterial Highway Upgrade`,
      department: departmentId,
      districtId,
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
  ];
}
