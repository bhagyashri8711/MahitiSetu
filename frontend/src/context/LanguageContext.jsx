import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'kn', label: 'ಕನ್ನಡ', nativeLabel: 'ಕನ್ನಡ (Kannada)', flag: '🇮🇳' },
  { code: 'hi', label: 'हिन्दी', nativeLabel: 'हिन्दी (Hindi)', flag: '🇮🇳' },
  { code: 'mr', label: 'मराठी', nativeLabel: 'मराठी (Marathi)', flag: '🇮🇳' },
];

const TRANSLATIONS = {
  en: {
    // Gov Utility Bar
    gokTitle: 'Government of Karnataka',
    goiTitle: 'Government of India',
    skipToMain: 'Skip to main content',
    screenReader: 'Screen Reader Access',
    fontSize: 'Font Size',
    highContrast: 'High Contrast',
    normalContrast: 'Normal',

    // Official Header
    portalTitle: 'MahitiSetu',
    portalSubtitle: 'Karnataka Public Fund & Project Transparency Portal',
    portalTagline: 'Department of E-Governance & Administrative Reforms, Govt. of Karnataka',
    digitalIndia: 'Digital India Initiative',
    socialAuditCompliant: 'RTI & Social Audit Compliant',

    // Marquee
    latestNotice: 'LATEST NOTICE: Social Audit reports for FY 2025-26 are now open for citizen verification across all 31 districts of Karnataka. Geotagged inspection reports and proofs are live.',

    // Navigation
    navHome: 'Home',
    navCitizenAudit: 'Voting Citizen Audit',
    navProjects: 'Public Works Registry',
    navDepartments: 'Departments',
    navAudits: 'Financial Audits',
    navFileComplaint: 'File Complaint',
    navTrackComplaint: 'Track Complaint',
    navReceivedComplaints: 'Received Complaints',
    navOfficerConsole: 'Officer Console',
    navLogin: 'Official / Citizen Login',
    navLogout: 'Sign Out',

    // Header & Sidebar Common
    portalNavigation: 'Portal Navigation',
    mainMenu: 'Main Menu',
    menu: 'Menu',
    govServices: 'Public Governance Services',
    portalDescShort: 'Citizen Social Audit & Works Verification',
    helplineLabel: 'Helpline',
    socialAuditHelpline: 'Social Audit Helpline',
    auditHelpline: 'Audit Helpline',
    tollFree: 'Toll-Free',
    circular: 'Circular',
    sidebarFooterNotice: 'Karnataka Public Fund Social Audit Portal • RTI Section 4 Aligned',
    votingCitizen: 'Voting Citizen',
    authorizedOfficer: 'Authorized Officer',
    myDashboard: 'My Dashboard',
    voterBadge: 'VOTER',
    officialBadge: 'OFFICIAL',
    myCitizenAudit: 'My Citizen Audit',
    officerDashboard: 'Officer Dashboard',
    portalLoginBtn: 'Portal Login →',

    // Voting Citizen Dashboard
    voterDashboardTitle: 'Karnataka Voting Citizen Social Audit Portal',
    voterDashboardSubtitle: 'Empowering registered voters to inspect public works across every district and taluk with geotagged photo evidence and verified document proofs.',
    voterIdentity: 'Voting Citizen Identity',
    voterIdLabel: 'Voter ID (EPIC)',
    constituencyLabel: 'Assembly Constituency',
    electoralRollStatus: 'Verified Electorate (Electoral Roll 2026)',
    areaDistribution: '1. Area-Wise Distribution',
    selectDistrict: 'Select District of Karnataka',
    selectTaluk: 'Select Taluk / Block',
    selectDepartment: 'Select Department Sector',
    viewDataOnly: 'Inspection View (Geotag Photos & Proof Documents)',
    backToDistricts: '← Back to Districts',
    backToTaluks: '← Back to Taluks',
    allSectors: 'All Sectors',
    totalDistricts: 'Total Districts',
    totalTaluks: 'Total Taluks',
    activeWorks: 'Active Works',
    sanctionedBudget: 'Sanctioned Outlay',
    disbursedBudget: 'Funds Disbursed',
    balanceBudget: 'Balance in Treasury',
    progress: 'Milestone Progress',
    contractor: 'Contractor',
    nodalOfficer: 'Divisional Nodal Officer',
    geotagPhotosTitle: '📸 Geo-Tagged On-Site Inspection Photos',
    geotagSubtitle: 'Physical field inspection photographs with GPS coordinates, timestamp and DGPS instrument signatures.',
    proofDocumentsTitle: '📄 Proofs of Official Government Documents',
    proofSubtitle: 'Digitally signed sanction orders, laboratory core audit certificates, and measurement book (MB) extracts.',
    latitude: 'Latitude',
    longitude: 'Longitude',
    capturedAt: 'Captured At',
    inspectionStage: 'Inspection Stage',
    verifiedStamp: 'NIC / GOK Verified',
    viewProofDoc: 'View Official Document Proof',
    reportDiscrepancy: 'Report Discrepancy on this Work',

    // Dual Identity Login
    portalSignIn: 'Government Portal Sign In',
    portalSignInSubtitle: 'Select your specific governance identity to access your dedicated portal',
    tabVotingCitizen: '🗳️ Voting Citizen Login',
    tabOfficer: '🏛️ Authorized Official Login',
    citizenLoginHint: 'Enter your Voter ID (EPIC Number) or Mobile Number to access taluk-wise works audit.',
    officerLoginHint: 'Enter your Karnataka Govt Insurance Dept (KGID) ID / Official Gov Email to manage works.',
    voterIdInput: 'Voter ID (EPIC Number)',
    officialEmailInput: 'Official Gov Email / KGID ID',
    passwordInput: 'Password / Security PIN',
    loginBtn: 'Sign In to Portal',
    quickDemoAccess: 'One-Click Official Demo Access:',
    quickLoginCitizen: '👤 Voting Citizen (Belagavi Resident)',
    quickLoginOfficer: '🏛️ PWD Chief Engineer (Authorized Officer)',
    quickLoginAdmin: '🛡️ State Treasury Auditor',

    // Department Names
    deptHealth: 'Healthcare & Medical Services',
    deptEducation: 'School Education & Literacy',
    deptFamilyWelfare: 'Family Welfare & Child Nutrition',
    deptPwd: 'Public Works Department (PWD & Highways)',
    deptWater: 'Water Resources & Irrigation (WRD)',
    deptRdpr: 'Rural Development & Panchayati Raj (RDPR)',
  },

  kn: {
    // Gov Utility Bar
    gokTitle: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ',
    goiTitle: 'ಭಾರತ ಸರ್ಕಾರ',
    skipToMain: 'ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ತೆರಳಿ',
    screenReader: 'ಸ್ಕ್ರೀನ್ ರೀಡರ್ ಪ್ರವೇಶ',
    fontSize: 'ಅಕ್ಷರದ ಗಾತ್ರ',
    highContrast: 'ಗರಿಷ್ಠ ಕಾಂಟ್ರಾಸ್ಟ್',
    normalContrast: 'ಸಾಮಾನ್ಯ',

    // Official Header
    portalTitle: 'ಮಾಹಿತಿಸೇತು',
    portalSubtitle: 'ಕರ್ನಾಟಕ ಸಾರ್ವಜನಿಕ ನಿಧಿ ಮತ್ತು ಯೋಜನೆ ಪಾರದರ್ಶಕತೆ ಪೋರ್ಟಲ್',
    portalTagline: 'ಇ-ಆಡಳಿತ ಮತ್ತು ಆಡಳಿತ ಸುಧಾರಣೆಗಳ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ',
    digitalIndia: 'ಡಿಜಿಟಲ್ ಇಂಡಿಯಾ ಉಪಕ್ರಮ',
    socialAuditCompliant: 'ಮಾಹಿತಿ ಹಕ್ಕು (RTI) ಮತ್ತು ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನೆ',

    // Marquee
    latestNotice: 'ತಾಜಾ ಪ್ರಕಟಣೆ: 2025-26 ನೇ ಸಾಲಿನ ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿಗಳ ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನಾ ವರದಿಗಳು ಕರ್ನಾಟಕದ ಎಲ್ಲಾ 31 ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಸಾರ್ವಜನಿಕ ಪರಿಶೀಲನೆಗೆ ಲಭ್ಯವಿದೆ. ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳು ಮತ್ತು ದಾಖಲೆಗಳು ಅಪ್‌ಲೋಡ್ ಆಗಿವೆ.',

    // Navigation
    navHome: 'ಮುಖಪುಟ',
    navCitizenAudit: 'ಮತದಾರ ನಾಗರಿಕ ಲೆಕ್ಕಪರಿಶೋಧನೆ',
    navProjects: 'ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿಗಳು',
    navDepartments: 'ಇಲಾಖೆಗಳು',
    navAudits: 'ಹಣಕಾಸು ಪರಿಶೋಧನೆ',
    navFileComplaint: 'ದೂರು ಸಲ್ಲಿಸಿ',
    navTrackComplaint: 'ದೂರು ಸ್ಥಿತಿ ಪರಿಶೀಲನೆ',
    navReceivedComplaints: 'ಸ್ವೀಕರಿಸಿದ ದೂರುಗಳು',
    navOfficerConsole: 'ಅಧಿಕಾರಿ ಕನ್ಸೋಲ್',
    navLogin: 'ಅಧಿಕಾರಿ / ನಾಗರಿಕ ಲಾಗಿನ್',
    navLogout: 'ನಿರ್ಗಮಿಸಿ',

    // Header & Sidebar Common
    portalNavigation: 'ಪೋರ್ಟಲ್ ನ್ಯಾವಿಗೇಷನ್',
    mainMenu: 'ಇಲಾಖಾ ಮೆನು',
    menu: 'ಮೆನು',
    govServices: 'ಸಾರ್ವಜನಿಕ ಆಡಳಿತ ಸೇವೆಗಳು',
    portalDescShort: 'ನಾಗರಿಕ ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನೆ ಮತ್ತು ಕಾಮಗಾರಿಗಳ ಪರಿಶೀಲನೆ',
    helplineLabel: 'ಸಹಾಯವಾಣಿ',
    socialAuditHelpline: 'ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನಾ ಸಹಾಯವಾಣಿ',
    auditHelpline: 'ಲೆಕ್ಕಪರಿಶೋಧನೆ ಸಹಾಯವಾಣಿ',
    tollFree: 'ಉಚಿತ ಕರೆ',
    circular: 'ಸುತ್ತೋಲೆ',
    sidebarFooterNotice: 'ಕರ್ನಾಟಕ ಸಾರ್ವಜನಿಕ ನಿಧಿ ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನಾ ಪೋರ್ಟಲ್ • RTI ವಿಭಾಗ 4 ಅನುಸಾರ',
    votingCitizen: 'ಮತದಾರ ನಾಗರಿಕ',
    authorizedOfficer: 'ಅಧಿಕೃತ ಅಧಿಕಾರಿ',
    myDashboard: 'ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    voterBadge: 'ಮತದಾರ',
    officialBadge: 'ಅಧಿಕಾರಿ',
    myCitizenAudit: 'ನನ್ನ ಮತದಾರ ಪರಿಶೋಧನೆ',
    officerDashboard: 'ಅಧಿಕಾರಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    portalLoginBtn: 'ಪೋರ್ಟಲ್ ಲಾಗಿನ್ →',

    // Voting Citizen Dashboard
    voterDashboardTitle: 'ಕರ್ನಾಟಕ ಮತದಾರ ನಾಗರಿಕ ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನಾ ಪೋರ್ಟಲ್',
    voterDashboardSubtitle: 'ನೋಂದಾಯಿತ ಮತದಾರರು ತಮ್ಮ ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲೂಕುಗಳಲ್ಲಿ ನಡೆಯುತ್ತಿರುವ ಸಾರ್ವಜನಿಕ ಕಾಮಗಾರಿಗಳನ್ನು ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳು ಮತ್ತು ಅಧಿಕೃತ ದಾಖಲೆಗಳ ಮೂಲಕ ಪರಿಶೀಲಿಸಲು ವೇದಿಕೆ.',
    voterIdentity: 'ಮತದಾರ ನಾಗರಿಕ ಗುರುತು',
    voterIdLabel: 'ಮತದಾರ ಗುರುತಿನ ಸಂಖ್ಯೆ (EPIC)',
    constituencyLabel: 'ವಿಧಾನಸಭಾ ಕ್ಷೇತ್ರ',
    electoralRollStatus: 'ದೃಢೀಕೃತ ಮತದಾರರು (ಮತದಾರರ ಪಟ್ಟಿ 2026)',
    areaDistribution: '1. ಪ್ರದೇಶವಾರು ಹಂಚಿಕೆ (ಕರ್ನಾಟಕ)',
    selectDistrict: 'ಕರ್ನಾಟಕದ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    selectTaluk: 'ತಾಲೂಕನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    selectDepartment: 'ಇಲಾಖಾ ವಲಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    viewDataOnly: 'ಮಾಹಿತಿ ವೀಕ್ಷಣೆ (ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳು & ದಾಖಲೆಗಳು)',
    backToDistricts: '← ಜಿಲ್ಲೆಗಳ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ',
    backToTaluks: '← ತಾಲೂಕುಗಳ ಪಟ್ಟಿಗೆ ಹಿಂತಿರುಗಿ',
    allSectors: 'ಎಲ್ಲಾ ವಲಯಗಳು',
    totalDistricts: 'ಒಟ್ಟು ಜಿಲ್ಲೆಗಳು',
    totalTaluks: 'ಒಟ್ಟು ತಾಲೂಕುಗಳು',
    activeWorks: 'ಸಕ್ರಿಯ ಕಾಮಗಾರಿಗಳು',
    sanctionedBudget: 'ಮಂಜೂರಾದ ಅನುದಾನ',
    disbursedBudget: 'ಬಿಡುಗಡೆಯಾದ ಹಣ',
    balanceBudget: 'ಖಜಾನೆಯಲ್ಲಿ ಬಾಕಿ ಮೊತ್ತ',
    progress: 'ಕಾಮಗಾರಿ ಪ್ರಗತಿ',
    contractor: 'ಗುತ್ತಿಗೆದಾರರು',
    nodalOfficer: 'ವಿಭಾಗೀಯ ನೋಡಲ್ ಅಧಿಕಾರಿ',
    geotagPhotosTitle: '📸 ಜಿಯೋಟ್ಯಾಗ್ ಮಾಡಲಾದ ಸ್ಥಳ ತಪಾಸಣಾ ಫೋಟೋಗಳು',
    geotagSubtitle: 'GPS ನಿರ್ದೇಶಾಂಕಗಳು, ದಿನಾಂಕ-ಸಮಯ ಮತ್ತು ಅಧಿಕಾರಿ ದೃಢೀಕರಣದೊಂದಿಗೆ ಆನ್-ಸೈಟ್ ಭೌತಿಕ ತಪಾಸಣಾ ಫೋಟೋಗಳು.',
    proofDocumentsTitle: '📄 ಅಧಿಕೃತ ಸರ್ಕಾರಿ ದಾಖಲೆಗಳ ಪುರಾವೆಗಳು',
    proofSubtitle: 'ಡಿಜಿಟಲ್ ಸಹಿ ಹೊಂದಿದ ಸರ್ಕಾರಿ ಮಂಜೂರಾತಿ ಆದೇಶಗಳು, ಪ್ರಯೋಗಾಲಯ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಾ ಪ್ರಮಾಣಪತ್ರಗಳು ಮತ್ತು ಮಾಪನ ಪುಸ್ತಕ (MB) ನಕಲುಗಳು.',
    latitude: 'ಅಕ್ಷಾಂಶ (Latitude)',
    longitude: 'ರೇಖಾಂಶ (Longitude)',
    capturedAt: 'ಫೋಟೋ ತೆಗೆದ ಸಮಯ',
    inspectionStage: 'ತಪಾಸಣಾ ಹಂತ',
    verifiedStamp: 'NIC / ಸರ್ಕಾರದಿಂದ ದೃಢೀಕರಿಸಲಾಗಿದೆ',
    viewProofDoc: 'ಅಧಿಕೃತ ದಾಖಲೆಯ ಪುರಾವೆ ವೀಕ್ಷಿಸಿ',
    reportDiscrepancy: 'ಈ ಕಾಮಗಾರಿಯ ಬಗ್ಗೆ ಲೋಪ/ದೂರು ದಾಖಲಿಸಿ',

    // Dual Identity Login
    portalSignIn: 'ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ ಸೈನ್ ಇನ್',
    portalSignInSubtitle: 'ನಿಮ್ಮ ಮೀಸಲಾದ ಪೋರ್ಟಲ್ ಪ್ರವೇಶಿಸಲು ನಿಮ್ಮ ನಿರ್ದಿಷ್ಟ ಆಡಳಿತಾತ್ಮಕ ಗುರುತನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    tabVotingCitizen: '🗳️ ಮತದಾರ ನಾಗರಿಕ ಲಾಗಿನ್',
    tabOfficer: '🏛️ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿ ಲಾಗಿನ್',
    citizenLoginHint: 'ತಾಲೂಕುವಾರು ಕಾಮಗಾರಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ನಿಮ್ಮ ಮತದಾರರ ಗುರುತಿನ ಚೀಟಿ (EPIC) ನಮೂದಿಸಿ.',
    officerLoginHint: 'ಕಾಮಗಾರಿಗಳನ್ನು ನಿರ್ವಹಿಸಲು ನಿಮ್ಮ KGID ಸಂಖ್ಯೆ ಅಥವಾ ಅಧಿಕೃತ ಇಮೇಲ್ ನಮೂದಿಸಿ.',
    voterIdInput: 'ಮತದಾರರ ಗುರುತಿನ ಸಂಖ್ಯೆ (EPIC)',
    officialEmailInput: 'ಅಧಿಕೃತ ಇಮೇಲ್ / KGID ಸಂಖ್ಯೆ',
    passwordInput: 'ಗುಪ್ತಪದ (Password / PIN)',
    loginBtn: 'ಪೋರ್ಟಲ್‌ಗೆ ಪ್ರವೇಶಿಸಿ',
    quickDemoAccess: 'ಒಂದು-ಕ್ಲಿಕ್ ಡೆಮೊ ಪ್ರವೇಶ:',
    quickLoginCitizen: '👤 ಮತದಾರ ನಾಗರಿಕ (ಬೆಳಗಾವಿ ನಿವಾಸಿ)',
    quickLoginOfficer: '🏛️ ಪಿಡಬ್ಲ್ಯೂಡಿ ಮುಖ್ಯ ಇಂಜಿನಿಯರ್ (ಅಧಿಕಾರಿ)',
    quickLoginAdmin: '🛡️ ರಾಜ್ಯ ಖಜಾನೆ ಲೆಕ್ಕಪರಿಶೋಧಕರು',

    // Department Names
    deptHealth: 'ಆರೋಗ್ಯ ಮತ್ತು ವೈದ್ಯಕೀಯ ಸೇವೆಗಳು',
    deptEducation: 'ಶಾಲಾ ಶಿಕ್ಷಣ ಮತ್ತು ಸಾಕ್ಷರತೆ ಇಲಾಖೆ',
    deptFamilyWelfare: 'ಕುಟುಂಬ ಕಲ್ಯಾಣ ಮತ್ತು ಮಕ್ಕಳ ಪೌಷ್ಟಿಕತೆ',
    deptPwd: 'ಲೋಕೋಪಯೋಗಿ ಇಲಾಖೆ (PWD)',
    deptWater: 'ಜಲ ಸಂಪನ್ಮೂಲ ಮತ್ತು ನೀರಾವರಿ ಇಲಾಖೆ',
    deptRdpr: 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ (RDPR)',
  },

  hi: {
    // Gov Utility Bar
    gokTitle: 'कर्नाटक सरकार',
    goiTitle: 'भारत सरकार',
    skipToMain: 'मुख्य सामग्री पर जाएं',
    screenReader: 'स्क्रीन रीडर एक्सेस',
    fontSize: 'फॉन्ट आकार',
    highContrast: 'हाई कंट्रास्ट',
    normalContrast: 'सामान्य',

    // Official Header
    portalTitle: 'माहितीसेतु',
    portalSubtitle: 'कर्नाटक सार्वजनिक निधि एवं परियोजना पारदर्शिता पोर्टल',
    portalTagline: 'ई-गवर्नेंस एवं प्रशासनिक सुधार विभाग, कर्नाटक सरकार',
    digitalIndia: 'डिजिटल इंडिया पहल',
    socialAuditCompliant: 'सूचना का अधिकार (RTI) एवं सामाजिक लेखापरीक्षा',

    // Marquee
    latestNotice: 'नवीनतम सूचना: वित्त वर्ष 2025-26 के लिए सामाजिक अंकेक्षण रिपोर्ट कर्नाटक के सभी 31 जिलों में सत्यापन हेतु उपलब्ध है। जियोटैग्ड निरीक्षण तस्वीरें एवं दस्तावेज लाइव हैं।',

    // Navigation
    navHome: 'मुख्य पृष्ठ',
    navCitizenAudit: 'मतदाता नागरिक लेखापरीक्षा',
    navProjects: 'सार्वजनिक कार्य',
    navDepartments: 'विभाग',
    navAudits: 'वित्तीय ऑडिट',
    navFileComplaint: 'शिकायत दर्ज करें',
    navTrackComplaint: 'शिकायत की स्थिति',
    navOfficerConsole: 'अधिकारी कंसोल',
    navLogin: 'अधिकारी / नागरिक लॉगिन',
    navLogout: 'साइन आउट',

    // Voting Citizen Dashboard
    voterDashboardTitle: 'कर्नाटक मतदाता नागरिक सामाजिक लेखापरीक्षा पोर्टल',
    voterDashboardSubtitle: 'पंजीकृत मतदाताओं के लिए अपने जिले और तालुका के विकास कार्यों को जियोटैग फोटो और सरकारी दस्तावेजों के साथ सत्यापित करने का मंच।',
    voterIdentity: 'मतदाता नागरिक पहचान',
    voterIdLabel: 'मतदाता पहचान पत्र (EPIC)',
    constituencyLabel: 'विधानसभा क्षेत्र',
    electoralRollStatus: 'सत्यापित मतदाता (मतदाता सूची 2026)',
    areaDistribution: '1. क्षेत्रवार वितरण (कर्नाटक)',
    selectDistrict: 'कर्नाटक का जिला चुनें',
    selectTaluk: 'तालुका चुनें',
    selectDepartment: 'विभागीय क्षेत्र चुनें',
    viewDataOnly: 'डेटा निरीक्षण (जियोटैग फोटो एवं दस्तावेज प्रमाण)',
    backToDistricts: '← जिलों की सूची पर वापस',
    backToTaluks: '← तालुका सूची पर वापस',
    allSectors: 'सभी विभाग',
    totalDistricts: 'कुल जिले',
    totalTaluks: 'कुल तालुका',
    activeWorks: 'सक्रिय कार्य',
    sanctionedBudget: 'स्वीकृत बजट',
    disbursedBudget: 'जारी राशि',
    balanceBudget: 'राजकोष में शेष राशि',
    progress: 'कार्य प्रगति',
    contractor: 'ठेकेदार',
    nodalOfficer: 'नोडल अधिकारी',
    geotagPhotosTitle: '📸 जियोटैग्ड फील्ड निरीक्षण तस्वीरें',
    geotagSubtitle: 'जीपीएस निर्देशांक, दिनांक-समय और आधिकारिक सत्यापन के साथ वास्तविक ऑन-साइट तस्वीरें।',
    proofDocumentsTitle: '📄 आधिकारिक सरकारी दस्तावेज प्रमाण',
    proofSubtitle: 'डिजिटली हस्ताक्षरित स्वीकृति आदेश, लैब गुणवत्ता रिपोर्ट और माप पुस्तिका (MB) अंश।',
    latitude: 'अक्षांश (Latitude)',
    longitude: 'देशांतर (Longitude)',
    capturedAt: 'तस्वीर का समय',
    inspectionStage: 'निरीक्षण चरण',
    verifiedStamp: 'NIC / सरकार द्वारा सत्यापित',
    viewProofDoc: 'आधिकारिक दस्तावेज देखें',
    reportDiscrepancy: 'इस कार्य पर शिकायत दर्ज करें',

    // Dual Identity Login
    portalSignIn: 'सरकारी पोर्टल साइन इन',
    portalSignInSubtitle: 'अपने समर्पित पोर्टल तक पहुँचने के लिए अपनी विशिष्ट पहचान चुनें',
    tabVotingCitizen: '🗳️ मतदाता नागरिक लॉगिन',
    tabOfficer: '🏛️ अधिकृत सरकारी अधिकारी लॉगिन',
    citizenLoginHint: 'तालुकावार कार्यों का ऑडिट करने के लिए अपना वोटर आईडी (EPIC) दर्ज करें।',
    officerLoginHint: 'कार्यों के प्रबंधन के लिए अपना KGID नंबर या सरकारी ईमेल दर्ज करें।',
    voterIdInput: 'वोटर आईडी (EPIC नंबर)',
    officialEmailInput: 'आधिकारिक ईमेल / KGID आईडी',
    passwordInput: 'पासवर्ड / सुरक्षा पिन',
    loginBtn: 'पोर्टल में प्रवेश करें',
    quickDemoAccess: 'वन-क्लिक डेमो एक्सेस:',
    quickLoginCitizen: '👤 मतदाता नागरिक (बेलगावी निवासी)',
    quickLoginOfficer: '🏛️ PWD मुख्य अभियंता (अधिकारी)',
    quickLoginAdmin: '🛡️ राज्य कोषागार लेखापरीक्षक',

    // Department Names
    deptHealth: 'स्वास्थ्य एवं चिकित्सा सेवाएं',
    deptEducation: 'स्कूली शिक्षा एवं साक्षरता विभाग',
    deptFamilyWelfare: 'परिवार कल्याण एवं बाल पोषण',
    deptPwd: 'लोक निर्माण विभाग (PWD)',
    deptWater: 'जल संसाधन एवं सिंचाई विभाग',
    deptRdpr: 'ग्रामीण विकास एवं पंचायती राज (RDPR)',
  },

  mr: {
    // Gov Utility Bar
    gokTitle: 'कर्नाटक शासन',
    goiTitle: 'भारत सरकार',
    skipToMain: 'मुख्य मजकुराकडे जा',
    screenReader: 'स्क्रीन रीडर प्रवेश',
    fontSize: 'फॉन्ट आकार',
    highContrast: 'हाय कॉन्ट्रास्ट',
    normalContrast: 'सामान्य',

    // Official Header
    portalTitle: 'माहितीसेतू',
    portalSubtitle: 'सार्वजनिक निधी व प्रकल्प पारदर्शकता पोर्टल',
    portalTagline: 'ई-प्रशासन व प्रशासकीय सुधारणा विभाग, कर्नाटक शासन',
    digitalIndia: 'डिजिटल इंडिया उपक्रम',
    socialAuditCompliant: 'माहिती अधिकार व सामाजिक लेखापरीक्षण',

    // Marquee
    latestNotice: 'ताज्या सूचना: आर्थिक वर्ष 2025-26 च्या सार्वजनिक विकास कामांचे सामाजिक लेखापरीक्षण अहवाल कर्नाटकच्या सर्व 31 जिल्ह्यांमध्ये तपासणीसाठी उपलब्ध आहेत. जिओटॅग फोटो व कागदपत्रे लाईव्ह आहेत.',

    // Navigation
    navHome: 'मुख्यपृष्ठ',
    navCitizenAudit: 'मतदार नागरिक लेखापरीक्षण',
    navProjects: 'सार्वजनिक विकासकामे',
    navDepartments: 'विभाग',
    navAudits: 'आर्थिक ऑडिट',
    navFileComplaint: 'तक्रार नोंदवा',
    navTrackComplaint: 'तक्रार स्थिती',
    navOfficerConsole: 'अधिकारी कन्सोल',
    navLogin: 'अधिकारी / नागरिक लॉगिन',
    navLogout: 'बाहेर पडा',

    // Voting Citizen Dashboard
    voterDashboardTitle: 'कर्नाटक मतदार नागरिक सामाजिक लेखापरीक्षण पोर्टल',
    voterDashboardSubtitle: 'नोंदणीकृत मतदारांना आपल्या जिल्हा आणि तालुक्यातील विकास कामांची जिओटॅग छायाचित्रे व अधिकृत कागदपत्रांसह तपासणी करण्याचे व्यासपीठ.',
    voterIdentity: 'मतदार नागरिक ओळख',
    voterIdLabel: 'मतदार ओळखपत्र (EPIC)',
    constituencyLabel: 'विधानसभा मतदारसंघ',
    electoralRollStatus: 'प्रमाणित मतदार (मतदार यादी 2026)',
    areaDistribution: '1. क्षेत्रनिहाय वितरण (कर्नाटक)',
    selectDistrict: 'कर्नाटकातील जिल्हा निवडा',
    selectTaluk: 'तालुका निवडा',
    selectDepartment: 'विभागीय क्षेत्र निवडा',
    viewDataOnly: 'माहिती पाहणी (जिओटॅग फोटो व कागदपत्र पुरावे)',
    backToDistricts: '← जिल्ह्यांच्या यादीकडे परत',
    backToTaluks: '← तालुक्यांच्या यादीकडे परत',
    allSectors: 'सर्व विभाग',
    totalDistricts: 'एकूण जिल्हे',
    totalTaluks: 'एकूण तालुके',
    activeWorks: 'सक्रिय कामे',
    sanctionedBudget: 'मंजूर निधी',
    disbursedBudget: 'वितरित निधी',
    balanceBudget: 'तिजोरीत शिल्लक निधी',
    progress: 'कामाची प्रगती',
    contractor: 'कंत्राटदार',
    nodalOfficer: 'विभागीय नोडल अधिकारी',
    geotagPhotosTitle: '📸 जिओटॅग केलेले फील्ड तपासणी फोटो',
    geotagSubtitle: 'जीपीएस अक्षांश-रेखांश, तारीख-वेळ आणि अधिकृत स्वाक्षरीसह प्रत्यक्ष कामाच्या जागेवरील फोटो.',
    proofDocumentsTitle: '📄 अधिकृत सरकारी कागदपत्र पुरावे',
    proofSubtitle: 'डिजिटल स्वाक्षरी असलेले मंजुरी आदेश, प्रयोगशाळा गुणवत्ता प्रमाणपत्रे आणि मोजमाप पुस्तक (MB) नोंदी.',
    latitude: 'अक्षांश (Latitude)',
    longitude: 'रेखांश (Longitude)',
    capturedAt: 'फोटोची वेळ',
    inspectionStage: 'तपासणीचा टप्पा',
    verifiedStamp: 'NIC / शासनाकडून प्रमाणित',
    viewProofDoc: 'अधिकृत कागदपत्र पुरावा पहा',
    reportDiscrepancy: 'या कामावर तक्रार नोंदवा',

    // Dual Identity Login
    portalSignIn: 'सरकारी पोर्टल साइन इन',
    portalSignInSubtitle: 'आपल्या समर्पित पोर्टलमध्ये प्रवेश करण्यासाठी आपली विशिष्ट ओळख निवडा',
    tabVotingCitizen: '🗳️ मतदार नागरिक लॉगिन',
    tabOfficer: '🏛️ अधिकृत सरकारी अधिकारी लॉगिन',
    citizenLoginHint: 'तालुकानिहाय कामांचे ऑडिट करण्यासाठी आपला मतदार ओळखपत्र (EPIC) क्रमांक प्रविष्ट करा.',
    officerLoginHint: 'कामे व्यवस्थापित करण्यासाठी आपला KGID क्रमांक किंवा सरकारी ईमेल प्रविष्ट करा.',
    voterIdInput: 'मतदार ओळखपत्र (EPIC क्रमांक)',
    officialEmailInput: 'अधिकृत ईमेल / KGID क्रमांक',
    passwordInput: 'पासवर्ड / सुरक्षा पिन',
    loginBtn: 'पोर्टलमध्ये प्रवेश करा',
    quickDemoAccess: 'वन-क्लिक डेमो प्रवेश:',
    quickLoginCitizen: '👤 मतदार नागरिक (बेळगाव रहिवासी)',
    quickLoginOfficer: '🏛️ PWD मुख्य अभियंता (अधिकारी)',
    quickLoginAdmin: '🛡️ राज्य कोषागार लेखापरीक्षक',

    // Department Names
    deptHealth: 'आरोग्य व वैद्यकीय सेवा विभाग',
    deptEducation: 'शालेय शिक्षण व साक्षरता विभाग',
    deptFamilyWelfare: 'कुटुंब कल्याण व बाल पोषण',
    deptPwd: 'सार्वजनिक बांधकाम विभाग (PWD)',
    deptWater: 'जलसंपदा व पाटबंधारे विभाग',
    deptRdpr: 'ग्रामविकास व पंचायत राज (RDPR)',
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('mahitsetu_language') || 'en';
  });
  const [fontSizeOffset, setFontSizeOffset] = useState(0); // -2, 0, +2
  const [zoomLevel, setZoomLevel] = useState(() => {
    const saved = Number(localStorage.getItem('mahitsetu_zoom'));
    return Number.isFinite(saved) && saved >= 60 && saved <= 150 ? saved : 100;
  });
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    localStorage.setItem('mahitsetu_language', language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${16 + fontSizeOffset}px`;
  }, [fontSizeOffset]);

  useEffect(() => {
    localStorage.setItem('mahitsetu_zoom', String(zoomLevel));
    document.documentElement.style.zoom = zoomLevel === 100 ? '' : `${zoomLevel}%`;
  }, [zoomLevel]);

  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast-mode');
    } else {
      document.body.classList.remove('high-contrast-mode');
    }
  }, [highContrast]);

  // Load Google Translate script for "Any Language" translation
  useEffect(() => {
    window.googleTranslateElementInit = () => {
      if (window.google && window.google.translate) {
        new window.google.translate.TranslateElement(
          {
            pageLanguage: 'en',
            includedLanguages: 'en,kn,hi,mr,te,ta,ml,bn,gu,pa,ur,ar,fr,es,de,zh-CN,ja',
            layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false,
          },
          'google_translate_element'
        );
      }
    };

    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.type = 'text/javascript';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const t = (key) => {
    const currentDict = TRANSLATIONS[language] || TRANSLATIONS['en'];
    return currentDict[key] || TRANSLATIONS['en'][key] || key;
  };

  const changeLanguage = (code) => {
    setLanguage(code);
  };

  const increaseFontSize = () => {
    setFontSizeOffset((prev) => Math.min(prev + 1.5, 4));
  };

  const decreaseFontSize = () => {
    setFontSizeOffset((prev) => Math.max(prev - 1.5, -3));
  };

  const resetFontSize = () => {
    setFontSizeOffset(0);
  };

  const zoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 10, 150));
  };

  const zoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 10, 60));
  };

  const resetZoom = () => {
    setZoomLevel(100);
  };

  const toggleHighContrast = () => {
    setHighContrast((prev) => !prev);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        changeLanguage,
        t,
        fontSizeOffset,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
        zoomLevel,
        zoomIn,
        zoomOut,
        resetZoom,
        highContrast,
        toggleHighContrast,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

