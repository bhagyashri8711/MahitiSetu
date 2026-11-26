// Comprehensive Demo Dataset for MahitiSetu
// Supports Multi-State Projects (Karnataka with Belagavi focus, Maharashtra, Goa, Telangana)
// Official Government Report SVGs used instead of external photos

export const STATE_DISTRICTS = {
  Karnataka: [
    'Belagavi',
    'Bengaluru Urban',
    'Bengaluru Rural',
    'Dharwad',
    'Hubballi',
    'Mysuru',
    'Kalaburagi',
    'Mangaluru (Dakshina Kannada)',
    'Vijayapura',
    'Shivamogga',
    'Ballari',
    'Tumakuru',
    'Udupi',
    'Bagalkote',
    'Bidar',
    'Gadag',
    'Uttara Kannada',
  ],
  Maharashtra: [
    'Pune',
    'Mumbai',
    'Nagpur',
    'Nashik',
    'Kolhapur',
    'Chhatrapati Sambhajinagar',
    'Thane',
    'Solapur',
    'Amravati',
    'Nanded',
    'Satara',
    'Sangli',
  ],
  Goa: [
    'North Goa',
    'South Goa',
  ],
  Telangana: [
    'Hyderabad',
    'Warangal',
    'Nizamabad',
    'Karimnagar',
  ],
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Madurai',
    'Salem',
  ],
  Gujarat: [
    'Ahmedabad',
    'Surat',
    'Vadodara',
    'Rajkot',
  ],
};

export const dummyDepartments = [
  {
    _id: '6650a12b3c4d5e6f7a8b9c01',
    name: 'Public Works Department (PWD)',
    code: 'KA-PWD',
    category: 'Infrastructure & PWD',
    ministry: 'Ministry of Public Works & State Highways, Govt. of Karnataka',
    description:
      'Planning, tendering, constructing, and supervising state arterial highways, ring roads, grade-separated flyovers, bridges, and administrative civil structures.',
    annualBudget: 7800000000, // ₹ 780 Cr
    budgetSpent: 5240000000, // ₹ 524 Cr
    activeProjectsCount: 14,
    resolvedComplaintsCount: 88,
    headOfficer: {
      name: 'Er. Basavaraj Patil',
      designation: 'Chief Engineer (North Karnataka Zone, Belagavi Division)',
      email: 'chief.belagavi@mahitsetu.gov.in',
      phone: '+91 831 240 5678',
      office: 'PWD Divisional Office, Club Road, Belagavi - 590001',
    },
    iconName: 'HardHat',
    color: '#0284c7',
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c02',
    name: 'Department of Healthcare & Medical Services',
    code: 'KA-HLTH',
    category: 'Healthcare',
    ministry: 'Department of Health & Medical Education, Karnataka',
    description:
      'Establishing district super-specialty hospitals, emergency trauma care units, modular intensive care units (ICUs), dialysis wards, and medical diagnostic facilities.',
    annualBudget: 5400000000, // ₹ 540 Cr
    budgetSpent: 4210000000, // ₹ 421 Cr
    activeProjectsCount: 11,
    resolvedComplaintsCount: 64,
    headOfficer: {
      name: 'Dr. Ramesh B.',
      designation: 'Director of Medical Services & Superintendent (BIMS Belagavi)',
      email: 'dir.healthcare@mahitsetu.gov.in',
      phone: '+91 831 240 9900',
      office: 'BIMS Administrative Block, Dr. B.R. Ambedkar Road, Belagavi',
    },
    iconName: 'HeartPulse',
    color: '#e11d48',
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c03',
    name: 'Department of Family Welfare & Child Nutrition',
    code: 'KA-FW',
    category: 'Family Welfare',
    ministry: 'Ministry of Health & Family Welfare Services, Karnataka',
    description:
      'Operating maternal health networks, rural Primary Health Centres (PHCs), neonatal intensive care, malnutrition alleviation, and Anganwadi health infrastructure.',
    annualBudget: 3900000000, // ₹ 390 Cr
    budgetSpent: 3120000000, // ₹ 312 Cr
    activeProjectsCount: 8,
    resolvedComplaintsCount: 42,
    headOfficer: {
      name: 'Dr. Savitri Kulkarni',
      designation: 'Joint Director (Family Welfare & Maternal Care, Belagavi)',
      email: 'fw.belagavi@mahitsetu.gov.in',
      phone: '+91 831 248 7722',
      office: 'District Family Welfare Bureau, Civil Hospital Compound, Belagavi',
    },
    iconName: 'Users',
    color: '#8b5cf6',
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c04',
    name: 'Department of School Education & Literacy',
    code: 'KA-EDU',
    category: 'Education',
    ministry: 'Department of School Education & Higher Literacy, Karnataka',
    description:
      'Modernizing government model high schools, constructing digital STEM robotics laboratories, solar smart classrooms, student libraries, and vocational training facilities.',
    annualBudget: 6100000000, // ₹ 610 Cr
    budgetSpent: 4750000000, // ₹ 475 Cr
    activeProjectsCount: 16,
    resolvedComplaintsCount: 95,
    headOfficer: {
      name: 'Prof. Ananth Murthy',
      designation: 'Deputy Director of Public Instruction (DDPI Belagavi)',
      email: 'ddpi.belagavi@mahitsetu.gov.in',
      phone: '+91 831 242 8833',
      office: 'DDPI Office Complex, College Road, Belagavi - 590001',
    },
    iconName: 'GraduationCap',
    color: '#d97706',
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c05',
    name: 'Water Resources & Irrigation Department (WRD)',
    code: 'KA-WRD',
    category: 'Water Resources',
    ministry: 'Water Resources & Command Area Development, Karnataka',
    description:
      'Executing concrete canal network lining, solar lift irrigation pipelines, check dams, and automated SCADA telemetry sluice gates servicing agricultural land.',
    annualBudget: 6200000000, // ₹ 620 Cr
    budgetSpent: 4180000000, // ₹ 418 Cr
    activeProjectsCount: 9,
    resolvedComplaintsCount: 51,
    headOfficer: {
      name: 'Er. Shivanand Hugar',
      designation: 'Superintending Engineer (Malaprabha Basin, Belagavi)',
      email: 'se.malaprabha@mahitsetu.gov.in',
      phone: '+91 831 242 1144',
      office: 'Irrigation Bhavan, Camp Area, Belagavi - 590009',
    },
    iconName: 'Droplets',
    color: '#0891b2',
  },
  {
    _id: '6650a12b3c4d5e6f7a8b9c06',
    name: 'Rural Development & Panchayati Raj (RDPR)',
    code: 'KA-RDPR',
    category: 'Rural Development',
    ministry: 'Department of Rural Development & Panchayati Raj, Karnataka',
    description:
      'Executing Jal Jeevan Mission piped drinking water plants, rural concrete roads, check dams, and Gram Panchayat solid waste treatment infrastructure.',
    annualBudget: 4800000000, // ₹ 480 Cr
    budgetSpent: 3950000000, // ₹ 395 Cr
    activeProjectsCount: 12,
    resolvedComplaintsCount: 73,
    headOfficer: {
      name: 'Sri Raghavendra Joshi (KAS)',
      designation: 'Chief Executive Officer (Belagavi Zilla Panchayat)',
      email: 'ceo.zpbelagavi@mahitsetu.gov.in',
      phone: '+91 831 240 3344',
      office: 'Zilla Panchayat Headquarters, Court Circle, Belagavi',
    },
    iconName: 'TreePine',
    color: '#16a34a',
  },
];

export const dummyProjects = [
  // 1. PWD - Infrastructure
  {
    _id: '6650a12b3c4d5e6f7a8b9c10',
    projectCode: 'KA-PRJ-2026-BEL01',
    title: 'Belagavi Smart City Ring Road & Flyover Expansion Corridor',
    description:
      'Construction of a 14.2 km 6-lane bypass corridor and grade-separated 1.8 km flyover connecting Khanapur Road, Chennamma Circle, and Sambra Airport node to decongest central Belagavi freight transit.',
    department: dummyDepartments[0],
    schemeName: 'Kalyan-Karnataka Urban Connectivity Scheme',
    sanctionOrderNo: 'GO-FD-PWD/2026/BLG-SAN-108',
    sanctionDate: '2026-01-14',
    sanctionedBudget: 580000000, // ₹ 58.00 Cr
    allocatedBudget: 450000000,
    spentBudget: 412000000, // ₹ 41.20 Cr
    startDate: '2026-02-01',
    expectedCompletionDate: '2026-12-31',
    status: 'In Progress',
    overallProgress: 72,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Belagavi',
      villageOrCity: 'Belagavi City',
      address: 'Khanapur Road to Chennamma Circle Junction KM 0 to KM 14',
      coordinates: { latitude: 15.8497, longitude: 74.4977 },
    },
    contractor: {
      name: 'M/s Kalyan Karnataka Infra Ltd',
      company: 'Kalyan Karnataka Highway Constructors',
      licenseNo: 'KA-PWD-CL1-2024-902',
      contactPhone: '+91 831 248 1199',
      awardedAmount: 565000000,
    },
    nodalOfficer: {
      name: 'Er. Basavaraj Patil',
      designation: 'Executive Engineer (PWD Belagavi Division)',
      email: 'ee.belagavi@mahitsetu.gov.in',
      phone: '+91 831 240 5678',
    },
    milestones: [
      {
        title: 'Geotechnical Bore Testing & Heavy Flyover Pier Castings',
        progressPercentage: 100,
        fundDisbursed: 145000000,
        status: 'Completed',
        targetDate: '2026-04-15',
      },
      {
        title: 'Pre-Stressed Girder Launching & Concrete Deck Slabs',
        progressPercentage: 100,
        fundDisbursed: 174000000,
        status: 'Completed',
        targetDate: '2026-08-30',
      },
      {
        title: 'Dense Bituminous Macadam (DBM) & 50mm Wearing Course',
        progressPercentage: 65,
        fundDisbursed: 93000000,
        status: 'In Progress',
        targetDate: '2026-10-31',
      },
      {
        title: 'Smart LED High-Mast Lighting & Crash Barrier Installation',
        progressPercentage: 25,
        fundDisbursed: 0,
        status: 'Pending',
        targetDate: '2026-12-31',
      },
    ],
    documents: [
      {
        title: 'Government Sanction Order (GO-FD-PWD/2026/BLG-SAN-108)',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
        uploadedAt: '2026-01-16',
      },
      {
        title: 'Official Quality Control Site Audit & Laboratory Core Test Report',
        documentType: 'Audit Report',
        fileUrl: '/documents/govt_inspection_report_belagavi.svg',
        uploadedAt: '2026-10-09',
      },
    ],
    photoUpdates: [
      {
        caption: 'Geo-tagged field inspection plate of surface core sampling in Belagavi',
        imageUrl: '/documents/evidence_road_cracks_belagavi.svg',
        uploadedAt: '2026-10-08',
      },
      {
        caption: 'Official inspection document and laboratory test certificate',
        imageUrl: '/documents/govt_inspection_report_belagavi.svg',
        uploadedAt: '2026-10-09',
      },
    ],
  },

  // 2. Healthcare Department
  {
    _id: '6650a12b3c4d5e6f7a8b9c12',
    projectCode: 'KA-PRJ-2026-BEL03',
    title: 'Belagavi Institute of Medical Sciences (BIMS) 350-Bed Super-Specialty Hospital Wing',
    description:
      'Construction of state-of-the-art 6-storey tertiary trauma, cardiology, and pediatric oncology hospital block with central medical gas pipeline and solar rooftop plant at BIMS Belagavi campus.',
    department: dummyDepartments[1],
    schemeName: 'Karnataka State Medical Infrastructure Fund',
    sanctionOrderNo: 'KA-HFW-BLG-SAN-2025-722',
    sanctionDate: '2024-11-20',
    sanctionedBudget: 820000000, // ₹ 82.00 Cr
    allocatedBudget: 820000000,
    spentBudget: 820000000, // ₹ 82.00 Cr
    startDate: '2024-12-15',
    expectedCompletionDate: '2026-05-31',
    actualCompletionDate: '2026-06-10',
    status: 'Completed',
    overallProgress: 100,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Belagavi',
      villageOrCity: 'Belagavi',
      address: 'BIMS Hospital Campus, Dr. B.R. Ambedkar Road',
      coordinates: { latitude: 15.8601, longitude: 74.5122 },
    },
    contractor: {
      name: 'Apex Healthcare Projects Consortium',
      company: 'Apex Infra India Ltd',
      licenseNo: 'KA-PWD-CL1-778',
      contactPhone: '+91 831 243 0011',
      awardedAmount: 810000000,
    },
    nodalOfficer: {
      name: 'Dr. Ramesh B.',
      designation: 'Medical Superintendent, BIMS Belagavi',
      email: 'ms.bims@mahitsetu.gov.in',
      phone: '+91 831 240 9900',
    },
    milestones: [
      {
        title: 'RCC Framed Structure & Seismic Isolation Dampers',
        progressPercentage: 100,
        fundDisbursed: 320000000,
        status: 'Completed',
      },
      {
        title: 'Modular ICUs, Operation Theaters & Medical Gas Plant',
        progressPercentage: 100,
        fundDisbursed: 310000000,
        status: 'Completed',
      },
      {
        title: 'Electrical Substation, Elevators & Fire NOC Validation',
        progressPercentage: 100,
        fundDisbursed: 190000000,
        status: 'Completed',
      },
    ],
    documents: [
      {
        title: 'Government Sanction Order & Completion Certificate',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [
      {
        caption: 'Completed BIMS Super-Specialty Hospital Block in Belagavi',
        imageUrl: '/documents/govt_inspection_report_belagavi.svg',
        uploadedAt: '2026-06-12',
      },
    ],
  },

  // 3. Family Welfare Department
  {
    _id: '6650a12b3c4d5e6f7a8b9c15',
    projectCode: 'KA-PRJ-2026-BEL04',
    title: 'Belagavi Rural Maternal & Child Welfare PHC Modernization Mission',
    description:
      'Comprehensive modernization of 18 Primary Health Centres (PHCs) across Saundatti, Gokak, and Bailhongal talukas with labor rooms, 24x7 solar power backups, cold-chain vaccine hubs, and digital telemedicine kiosks.',
    department: dummyDepartments[2],
    schemeName: 'National Health Mission - Karnataka Rural Healthcare',
    sanctionOrderNo: 'KA-FW-BLG-SAN-2025-188',
    sanctionDate: '2025-08-10',
    sanctionedBudget: 245000000, // ₹ 24.50 Cr
    allocatedBudget: 210000000,
    spentBudget: 172000000, // ₹ 17.20 Cr
    startDate: '2025-09-01',
    expectedCompletionDate: '2026-11-30',
    status: 'In Progress',
    overallProgress: 70,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Saundatti & Gokak',
      villageOrCity: 'Saundatti Rural Block',
      address: 'Community Health Centre & 18 Rural PHCs',
      coordinates: { latitude: 15.7667, longitude: 75.1167 },
    },
    contractor: {
      name: 'Shree Renuka Health Infrastructures',
      company: 'SRHI India Pvt Ltd',
      licenseNo: 'KA-HEALTH-CL2-441',
      contactPhone: '+91 831 247 6655',
      awardedAmount: 238000000,
    },
    nodalOfficer: {
      name: 'Dr. Savitri Kulkarni',
      designation: 'Joint Director (Family Welfare, Belagavi)',
      email: 'fw.belagavi@mahitsetu.gov.in',
      phone: '+91 831 248 7722',
    },
    milestones: [
      {
        title: 'Civil Retrofitting of 18 Labor Delivery Wards',
        progressPercentage: 100,
        fundDisbursed: 85000000,
        status: 'Completed',
      },
      {
        title: 'Solar Hybrid Rooftop Power & Vaccine Freezers',
        progressPercentage: 70,
        fundDisbursed: 62000000,
        status: 'In Progress',
      },
      {
        title: 'Telemedicine Diagnostic Equipment & Staff Training',
        progressPercentage: 40,
        fundDisbursed: 25000000,
        status: 'In Progress',
      },
    ],
    documents: [
      {
        title: 'Government Sanction Order (NHM-KA-2025-188)',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [],
  },

  // 4. Education Department
  {
    _id: '6650a12b3c4d5e6f7a8b9c17',
    projectCode: 'KA-PRJ-2026-BEL05',
    title: 'Belagavi District Model Smart Schools & Digital STEM Laboratories Initiative',
    description:
      'Transformation of 32 Government High Schools and Composite Junior Colleges across Belagavi and Chikkodi with interactive smart boards, robotics STEM laboratories, digital libraries, and sanitation complexes.',
    department: dummyDepartments[3],
    schemeName: 'Samagra Shiksha Karnataka Digital Mission',
    sanctionOrderNo: 'KA-EDU-BLG-SAN-2025-512',
    sanctionDate: '2025-05-18',
    sanctionedBudget: 310000000, // ₹ 31.00 Cr
    allocatedBudget: 310000000,
    spentBudget: 279000000, // ₹ 27.90 Cr
    startDate: '2025-06-01',
    expectedCompletionDate: '2026-09-30',
    status: 'In Progress',
    overallProgress: 90,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Belagavi & Chikkodi',
      villageOrCity: 'Government High School Hubs',
      address: '32 Selected Government High School Campuses',
      coordinates: { latitude: 15.852, longitude: 74.505 },
    },
    contractor: {
      name: 'EduTech Infra Solutions India',
      company: 'EduTech Systems Ltd',
      licenseNo: 'KA-EDU-VENDOR-89',
      contactPhone: '+91 831 241 3344',
      awardedAmount: 298000000,
    },
    nodalOfficer: {
      name: 'Prof. Ananth Murthy',
      designation: 'Deputy Director of Public Instruction (DDPI Belagavi)',
      email: 'ddpi.belagavi@mahitsetu.gov.in',
      phone: '+91 831 242 8833',
    },
    milestones: [
      {
        title: 'Classroom Acoustic Renovation & Electrical Rewiring',
        progressPercentage: 100,
        fundDisbursed: 110000000,
        status: 'Completed',
      },
      {
        title: 'Smart Board Displays & Broadband Satellite Dish Units',
        progressPercentage: 100,
        fundDisbursed: 115000000,
        status: 'Completed',
      },
      {
        title: 'Robotics STEM Kits & Teacher Curriculum Certification',
        progressPercentage: 70,
        fundDisbursed: 54000000,
        status: 'In Progress',
      },
    ],
    documents: [
      {
        title: 'Digital Classrooms Sanction Letter',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [],
  },

  // 5. Water Resources Department (WRD)
  {
    _id: '6650a12b3c4d5e6f7a8b9c11',
    projectCode: 'KA-PRJ-2026-BEL02',
    title: 'Malaprabha Right Bank Canal Modernization & Lift Irrigation Pipeline',
    description:
      'Modernizing 28 km of Malaprabha canal distributaries in Saundatti taluka, Belagavi district with concrete lining, automated telemetry sluice gates, and solar lift pumps servicing 14,000 hectares of farmland.',
    department: dummyDepartments[4],
    schemeName: 'Karnataka Irrigation Modernization Mission',
    sanctionOrderNo: 'KA-WRD-BLG-SAN-2025-450',
    sanctionDate: '2025-09-12',
    sanctionedBudget: 945000000, // ₹ 94.50 Cr
    allocatedBudget: 750000000,
    spentBudget: 681000000, // ₹ 68.10 Cr
    startDate: '2025-10-01',
    expectedCompletionDate: '2026-11-15',
    status: 'In Progress',
    overallProgress: 68,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Saundatti',
      villageOrCity: 'Saundatti (Savadatti)',
      address: 'Malaprabha Basin Distributary Section 7 to 12',
      coordinates: { latitude: 15.7667, longitude: 75.1167 },
    },
    contractor: {
      name: 'M/s Deccan Water Engineering Ltd',
      company: 'Deccan Irrigation Infrastructure',
      licenseNo: 'KA-WRD-SUPER-331',
      contactPhone: '+91 831 245 8822',
      awardedAmount: 920000000,
    },
    nodalOfficer: {
      name: 'Er. Shivanand Hugar',
      designation: 'Superintending Engineer (Malaprabha Canal Circle)',
      email: 'se.malaprabha@mahitsetu.gov.in',
      phone: '+91 831 242 1144',
    },
    milestones: [
      {
        title: 'Embankment Desilting & Earthen Grading (28 km)',
        progressPercentage: 100,
        fundDisbursed: 200000000,
        status: 'Completed',
      },
      {
        title: 'Cast-in-Situ Impervious Concrete Lining',
        progressPercentage: 75,
        fundDisbursed: 340000000,
        status: 'In Progress',
      },
      {
        title: 'Solar Lift Pumps & SCADA Telemetry Gate Automation',
        progressPercentage: 40,
        fundDisbursed: 141000000,
        status: 'In Progress',
      },
    ],
    documents: [
      {
        title: 'Government Sanction Order (KA-WRD-BLG-SAN-2025-450)',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [
      {
        caption: 'Inspection plate of canal retaining wall audit at Saundatti',
        imageUrl: '/documents/evidence_canal_leakage.svg',
        uploadedAt: '2026-08-16',
      },
    ],
  },

  // 6. Rural Development & Panchayati Raj (RDPR)
  {
    _id: '6650a12b3c4d5e6f7a8b9c18',
    projectCode: 'KA-PRJ-2026-BEL06',
    title: 'Jal Jeevan Mission Rural Piped Water Supply Grid (Belagavi South)',
    description:
      'Construction of multi-village treated drinking water filtration units, overhead distribution tanks, and 120 km ductile iron distribution pipe network across 42 villages in Khanapur taluka.',
    department: dummyDepartments[5],
    schemeName: 'Jal Jeevan Mission - Har Ghar Jal',
    sanctionOrderNo: 'KA-RDPR-JJ-2025-901',
    sanctionDate: '2025-07-22',
    sanctionedBudget: 420000000, // ₹ 42.00 Cr
    allocatedBudget: 380000000,
    spentBudget: 336000000, // ₹ 33.60 Cr
    startDate: '2025-08-15',
    expectedCompletionDate: '2026-10-31',
    status: 'In Progress',
    overallProgress: 80,
    location: {
      state: 'Karnataka',
      district: 'Belagavi',
      taluka: 'Khanapur',
      villageOrCity: 'Khanapur Rural Sector',
      address: 'Water Treatment Plant & 42 Gram Panchayat Tanks',
      coordinates: { latitude: 15.6333, longitude: 74.5167 },
    },
    contractor: {
      name: 'Malaprabha Rural Utilities Ltd',
      company: 'MRU Projects Corp',
      licenseNo: 'KA-RDPR-A1-2024',
      contactPhone: '+91 831 249 8811',
      awardedAmount: 405000000,
    },
    nodalOfficer: {
      name: 'Sri Raghavendra Joshi (KAS)',
      designation: 'CEO, Belagavi Zilla Panchayat',
      email: 'ceo.zpbelagavi@mahitsetu.gov.in',
      phone: '+91 831 240 3344',
    },
    milestones: [
      {
        title: 'River Intake Well & Water Filtration Facility',
        progressPercentage: 100,
        fundDisbursed: 160000000,
        status: 'Completed',
      },
      {
        title: '14 Overhead Storage Reservoirs (ELSR)',
        progressPercentage: 85,
        fundDisbursed: 120000000,
        status: 'In Progress',
      },
      {
        title: 'Household Tap Connection Meters & Testing',
        progressPercentage: 55,
        fundDisbursed: 56000000,
        status: 'In Progress',
      },
    ],
    documents: [
      {
        title: 'Jal Jeevan Sanction Notice',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [],
  },

  // 7. Bengaluru PWD Project
  {
    _id: '6650a12b3c4d5e6f7a8b9c13',
    projectCode: 'KA-PRJ-2026-BLR01',
    title: 'Bengaluru Peripheral Ring Road & Green Transit Corridor (Phase 2)',
    description:
      'Construction of an 8-lane eco-expressway bypass with integrated bus rapid transit lane to route heavy transit traffic away from Bengaluru metropolitan core.',
    department: dummyDepartments[0],
    schemeName: 'Namma Karnataka Mega City Infrastructure',
    sanctionOrderNo: 'KA-BDA-SAN-2025-1109',
    sanctionDate: '2025-07-15',
    sanctionedBudget: 1450000000, // ₹ 145.00 Cr
    allocatedBudget: 950000000,
    spentBudget: 795000000, // ₹ 79.50 Cr
    startDate: '2025-08-01',
    expectedCompletionDate: '2027-03-31',
    status: 'In Progress',
    overallProgress: 55,
    location: {
      state: 'Karnataka',
      district: 'Bengaluru Urban',
      taluka: 'Bengaluru South',
      villageOrCity: 'Electronic City to Sarjapur Corridor',
      coordinates: { latitude: 12.9716, longitude: 77.5946 },
    },
    contractor: {
      name: 'L&T Transportation Infrastructure',
      company: 'Larsen & Toubro Ltd',
      licenseNo: 'IND-NAT-HIGHWAY-01',
      awardedAmount: 1420000000,
    },
    nodalOfficer: {
      name: 'Er. C. Venkatesh',
      designation: 'Chief Engineer (BDA & PWD Bengaluru)',
      email: 'ce.bda@mahitsetu.gov.in',
    },
    milestones: [],
    documents: [
      {
        title: 'State Cabinet Sanction Order',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [],
  },

  // 8. Hubballi-Dharwad BRTS
  {
    _id: '6650a12b3c4d5e6f7a8b9c14',
    projectCode: 'KA-PRJ-2026-DHW01',
    title: 'Hubballi-Dharwad Twin City Smart BRTS Corridor Upgradation',
    description:
      'Upgradation of dedicated 22 km smart bus rapid transit lanes with intelligent signaling, electric bus charging hubs, and pedestrian skywalks connecting Hubballi and Dharwad.',
    department: dummyDepartments[0],
    schemeName: 'Smart Cities Mission Karnataka',
    sanctionOrderNo: 'KA-UDD-DHW-2025-304',
    sanctionDate: '2025-04-10',
    sanctionedBudget: 360000000, // ₹ 36.00 Cr
    allocatedBudget: 360000000,
    spentBudget: 306000000, // ₹ 30.60 Cr
    startDate: '2025-05-01',
    expectedCompletionDate: '2026-08-31',
    status: 'In Progress',
    overallProgress: 85,
    location: {
      state: 'Karnataka',
      district: 'Dharwad',
      taluka: 'Hubballi',
      villageOrCity: 'Hubballi-Dharwad',
      coordinates: { latitude: 15.3647, longitude: 75.124 },
    },
    contractor: {
      name: 'North Karnataka Transit Builders',
      company: 'NKTB Pvt Ltd',
      licenseNo: 'KA-BRTS-CLASS1-09',
      awardedAmount: 352000000,
    },
    nodalOfficer: {
      name: 'Er. Suresh Patil',
      designation: 'Managing Director, HDBRTS',
      email: 'md.hdbrts@mahitsetu.gov.in',
    },
    milestones: [],
    documents: [
      {
        title: 'Smart Cities Sanction Approval',
        documentType: 'Sanction Order',
        fileUrl: '/documents/govt_sanction_order_karnataka.svg',
      },
    ],
    photoUpdates: [],
  },
];

export const dummyComplaints = [
  // 1. PWD Complaint
  {
    _id: '6650a12b3c4d5e6f7a8b9c20',
    trackingId: 'MS-2026-BEL-01',
    project: dummyProjects[0],
    department: dummyDepartments[0],
    citizenContact: {
      name: 'Anand Kulkarni (Citizen Auditor)',
      email: 'anand.belagavi@civicwatch.org',
      phone: '+91 831 244 5566',
      isAnonymous: false,
    },
    category: 'Substandard Material Used',
    subject: 'Surface bitumen deficit and longitudinal cracks on Belagavi Khanapur Bypass Corridor',
    description:
      'Bituminous wearing course laid near KM 14.200 between Khanapur Road and Chennamma Circle developed severe 45mm cracks and aggregate raveling within 25 days of laying. Core samples visibly show inadequate asphalt thickness compared to sanctioned 50mm IRC specification.',
    locationGeo: {
      state: 'Karnataka',
      district: 'Belagavi',
      latitude: 15.8497,
      longitude: 74.4977,
      landmark: 'Near Khanapur Road Bypass Overbridge, Belagavi',
    },
    evidence: [
      {
        fileUrl: '/documents/evidence_road_cracks_belagavi.svg',
        fileType: 'image',
        uploadedAt: '2026-10-08',
      },
      {
        fileUrl: '/documents/govt_inspection_report_belagavi.svg',
        fileType: 'document',
        uploadedAt: '2026-10-09',
      },
    ],
    status: 'Action Taken',
    priority: 'High',
    investigationReport: {
      findings:
        'Official inspection conducted on 08-Oct-2026 by Quality Control Cell, PWD Belagavi Division. Laboratory tests at Government Engineering College confirmed binder content was 3.85% vs specified 5.20%, and layer thickness was only 32mm (-18mm deficit).',
      actionTaken:
        'Executive Engineer levied penalty of ₹ 3,75,000 on contractor M/s Kalyan Karnataka Infra Ltd, ordered cold-milling and re-laying of 1.8 KM defective stretch at contractor cost, and froze Milestone 3 payment release.',
      reportDocumentUrl: '/documents/govt_inspection_report_belagavi.svg',
      resolutionDate: '2026-10-18',
    },
    statusHistory: [
      {
        status: 'Submitted',
        comment: 'Confidential grievance filed with geo-tagged asphalt measurement plate by Belagavi citizens.',
        timestamp: '2026-10-08T09:42:00Z',
      },
      {
        status: 'Under Review',
        comment: 'Assigned to Er. C. M. Patil, Assistant Executive Engineer (QC), Belagavi Division.',
        timestamp: '2026-10-08T14:30:00Z',
      },
      {
        status: 'Site Inspection Scheduled',
        comment: 'On-site core drill samples extracted in presence of citizen representatives in Belagavi.',
        timestamp: '2026-10-09T11:00:00Z',
      },
      {
        status: 'Action Taken',
        comment: 'Official Government Audit Report published. Financial penalty levied and re-paving ordered.',
        timestamp: '2026-10-18T16:00:00Z',
      },
    ],
    createdAt: '2026-10-08',
  },

  // 2. Water Resources Complaint
  {
    _id: '6650a12b3c4d5e6f7a8b9c21',
    trackingId: 'MS-2026-BEL-02',
    project: dummyProjects[4],
    department: dummyDepartments[4],
    citizenContact: {
      name: 'Anonymous Farmer Collective',
      isAnonymous: true,
    },
    category: 'Abandoned or Incomplete Work',
    subject: 'Malaprabha Saundatti Canal Distributary 7 concrete lining breach and crop inundation',
    description:
      'A 40-meter section of concrete side wall collapsed near Saundatti town during trial canal water release. Seeping water inundated standing maize crops without any site supervisor attending the breach.',
    locationGeo: {
      state: 'Karnataka',
      district: 'Belagavi',
      latitude: 15.7667,
      longitude: 75.1167,
      landmark: 'Saundatti Distributary 7, Belagavi District',
    },
    evidence: [
      {
        fileUrl: '/documents/evidence_canal_leakage.svg',
        fileType: 'image',
        uploadedAt: '2026-08-16',
      },
    ],
    status: 'Resolved',
    priority: 'Critical',
    investigationReport: {
      findings:
        'Hydrostatic pressure caused localized soil liquefaction due to missing weep hole pipes in the retaining wall design.',
      actionTaken:
        'Weep hole drainage grid retrofitted and 40m wall reconstructed using high-strength M-30 pre-cast concrete panels under third-party structural audit.',
      reportDocumentUrl: '/documents/govt_inspection_report_belagavi.svg',
      resolutionDate: '2026-08-30',
    },
    statusHistory: [
      {
        status: 'Submitted',
        comment: 'Grievance submitted with photo plate by Saundatti farmers.',
        timestamp: '2026-08-16T08:15:00Z',
      },
      {
        status: 'Site Inspection Scheduled',
        comment: 'Superintending Engineer visited site with emergency disaster response team.',
        timestamp: '2026-08-17T10:00:00Z',
      },
      {
        status: 'Resolved',
        comment: 'Pre-cast panel reconstruction completed; canal water flow restored safely.',
        timestamp: '2026-08-30T17:30:00Z',
      },
    ],
    createdAt: '2026-08-16',
  },

  // 3. Healthcare Complaint
  {
    _id: '6650a12b3c4d5e6f7a8b9c23',
    trackingId: 'MS-2026-BEL-03',
    project: dummyProjects[1],
    department: dummyDepartments[1],
    citizenContact: {
      name: 'Sunil Badami (Patient Welfare Advocate)',
      email: 'sunil.belagavi@civichealth.in',
      phone: '+91 831 247 9988',
      isAnonymous: false,
    },
    category: 'Deviation from Approved Sanction',
    subject: 'BIMS Super-Specialty Wing 128-Slice CT Scanner electrical substation commissioning delay',
    description:
      'High-end 128-slice CT Scanner and Fluoroscopy machinery delivered 3 months ago remained uninstalled in wooden crates because the contractor delayed connecting the dedicated 250 kVA medical electrical feeder line.',
    locationGeo: {
      state: 'Karnataka',
      district: 'Belagavi',
      latitude: 15.8601,
      longitude: 74.5122,
      landmark: 'Ground Floor Radiology Block, BIMS Belagavi',
    },
    evidence: [
      {
        fileUrl: '/documents/govt_inspection_report_belagavi.svg',
        fileType: 'document',
        uploadedAt: '2026-09-12',
      },
    ],
    status: 'Resolved',
    priority: 'High',
    investigationReport: {
      findings:
        'HESCOM transformer installation was stalled due to contractor delay in cabling conduit laying. Medical superintendent intervened.',
      actionTaken:
        'Expedited HESCOM electrical substation clearance and CT unit calibrated and made operational for patients within 14 days.',
      reportDocumentUrl: '/documents/govt_inspection_report_belagavi.svg',
      resolutionDate: '2026-09-28',
    },
    statusHistory: [
      {
        status: 'Submitted',
        comment: 'Grievance submitted by civic patient advocates.',
        timestamp: '2026-09-12T11:00:00Z',
      },
      {
        status: 'Under Review',
        comment: 'Joint inspection by BIMS Superintendent and HESCOM engineers.',
        timestamp: '2026-09-14T15:00:00Z',
      },
      {
        status: 'Resolved',
        comment: 'Substation connected and CT diagnostic services operational.',
        timestamp: '2026-09-28T17:00:00Z',
      },
    ],
    createdAt: '2026-09-12',
  },

  // 4. Education Complaint
  {
    _id: '6650a12b3c4d5e6f7a8b9c24',
    trackingId: 'MS-2026-BEL-04',
    project: dummyProjects[3],
    department: dummyDepartments[3],
    citizenContact: {
      name: 'Sardar High School Parents Association',
      isAnonymous: false,
    },
    category: 'Substandard Material Used',
    subject: 'Model School Digital STEM Lab computer desk fixtures and missing robotics kits',
    description:
      '15 out of 30 delivered desktop units lacked UPS battery backup, and sanctioned AI-STEM robotics maker kits were missing from the delivered inventory at the school campus.',
    locationGeo: {
      state: 'Karnataka',
      district: 'Belagavi',
      latitude: 15.852,
      longitude: 74.505,
      landmark: 'Sardar High School Compound, Belagavi',
    },
    evidence: [
      {
        fileUrl: '/documents/govt_inspection_report_belagavi.svg',
        fileType: 'document',
        uploadedAt: '2026-08-04',
      },
    ],
    status: 'Action Taken',
    priority: 'Medium',
    investigationReport: {
      findings:
        'Vendor delivery team failed to supply Phase-2 robotics shipment and delivered unbranded UPS batteries.',
      actionTaken:
        'DDPI issued notice under Contract Clause 14 to replace all UPS units with certified batteries and dispatched remaining robotics kits.',
      reportDocumentUrl: '/documents/govt_inspection_report_belagavi.svg',
      resolutionDate: '2026-08-20',
    },
    statusHistory: [
      {
        status: 'Submitted',
        comment: 'Complaint lodged by parents committee.',
        timestamp: '2026-08-04T10:15:00Z',
      },
      {
        status: 'Action Taken',
        comment: 'Vendor supplied missing STEM kits and replacement UPS batteries.',
        timestamp: '2026-08-20T16:00:00Z',
      },
    ],
    createdAt: '2026-08-04',
  },

  // 5. Family Welfare Complaint
  {
    _id: '6650a12b3c4d5e6f7a8b9c25',
    trackingId: 'MS-2026-BEL-05',
    project: dummyProjects[2],
    department: dummyDepartments[2],
    citizenContact: {
      name: 'Gokak Gram Panchayat Health Committee',
      isAnonymous: false,
    },
    category: 'Public Safety Hazard',
    subject: 'Saundatti Rural Maternity PHC solar battery ventilation and ceiling water seepage',
    description:
      'Newly installed solar hybrid inverter room experienced rain seepage from the terrace joint, threatening battery damage during monsoon storms.',
    locationGeo: {
      state: 'Karnataka',
      district: 'Belagavi',
      latitude: 15.7667,
      longitude: 75.1167,
      landmark: 'Saundatti Rural Health Block, Belagavi',
    },
    evidence: [
      {
        fileUrl: '/documents/evidence_road_cracks_belagavi.svg',
        fileType: 'image',
        uploadedAt: '2026-09-18',
      },
    ],
    status: 'Resolved',
    priority: 'High',
    investigationReport: {
      findings: 'Terrace waterproofing membrane was incomplete around the solar conduit penetration sleeve.',
      actionTaken: 'Polymer waterproofing applied and elevated weather-proof battery rack installed.',
      reportDocumentUrl: '/documents/govt_inspection_report_belagavi.svg',
      resolutionDate: '2026-09-29',
    },
    statusHistory: [
      {
        status: 'Submitted',
        comment: 'Grievance submitted by Panchayat health supervisors.',
        timestamp: '2026-09-18T09:00:00Z',
      },
      {
        status: 'Resolved',
        comment: 'Polymer waterproofing completed and solar battery rack elevated.',
        timestamp: '2026-09-29T15:30:00Z',
      },
    ],
    createdAt: '2026-09-18',
  },
];
