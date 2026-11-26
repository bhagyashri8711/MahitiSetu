import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Vote,
  MapPin,
  Building2,
  FileText,
  Camera,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Search,
  Filter,
  Eye,
  ShieldCheck,
  Calendar,
  Compass,
  FileCheck,
  ChevronRight,
  ExternalLink,
  Download,
  X,
  Layers,
  HeartPulse,
  Users,
  GraduationCap,
  HardHat,
  Droplets,
  Trees,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { KARNATAKA_DISTRICTS, TALUK_SECTOR_WORKS } from '../data/karnatakaHierarchy';
import Badge from '../components/common/Badge';

const REGIONS = ['All Regions', 'Kittur Karnataka', 'Bengaluru Division', 'Mysuru Division', 'Kalyana Karnataka', 'Coastal Karnataka', 'Malenadu', 'Central Karnataka'];

const SECTORS = [
  { code: 'ALL', label: 'All Sectors', labelKn: 'ಎಲ್ಲಾ ವಲಯಗಳು', icon: Layers },
  { code: 'KA-PWD', label: 'PWD & Highways', labelKn: 'ಲೋಕೋಪಯೋಗಿ (PWD)', icon: HardHat },
  { code: 'KA-HLTH', label: 'Healthcare & Medical', labelKn: 'ಆರೋಗ್ಯ ಇಲಾಖೆ', icon: HeartPulse },
  { code: 'KA-EDU', label: 'School Education', labelKn: 'ಶಾಲಾ ಶಿಕ್ಷಣ', icon: GraduationCap },
  { code: 'KA-WRD', label: 'Water Resources', labelKn: 'ಜಲ ಸಂಪನ್ಮೂಲ', icon: Droplets },
  { code: 'KA-FW', label: 'Family Welfare', labelKn: 'ಕುಟುಂಬ ಕಲ್ಯಾಣ', icon: Users },
  { code: 'KA-RDPR', label: 'Rural Development (RDPR)', labelKn: 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ', icon: Trees },
];

const VotingCitizenDashboard = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  // Drill-down State:
  // Step 1: District -> Step 2: Taluk -> Step 3: Department Sector -> Step 4: View Data
  const [selectedDistrict, setSelectedDistrict] = useState(
    KARNATAKA_DISTRICTS.find((d) => d.id === 'belagavi') || KARNATAKA_DISTRICTS[0]
  );
  const [selectedTaluk, setSelectedTaluk] = useState(
    selectedDistrict?.taluks?.find((t) => t.id === 'belagavi-urban') || selectedDistrict?.taluks?.[0]
  );
  const [selectedSector, setSelectedSector] = useState('ALL');

  // Search and filter filters
  const [districtSearch, setDistrictSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All Regions');
  const [talukSearch, setTalukSearch] = useState('');

  // Modals for View Data Only
  const [activePhotoModal, setActivePhotoModal] = useState(null);
  const [activeDocModal, setActiveDocModal] = useState(null);

  // Filtered Districts
  const filteredDistricts = useMemo(() => {
    return KARNATAKA_DISTRICTS.filter((d) => {
      const matchSearch =
        d.name.toLowerCase().includes(districtSearch.toLowerCase()) ||
        d.nameKn.includes(districtSearch);
      const matchRegion = selectedRegion === 'All Regions' || d.region === selectedRegion;
      return matchSearch && matchRegion;
    });
  }, [districtSearch, selectedRegion]);

  // Filtered Taluks in Selected District
  const filteredTaluks = useMemo(() => {
    if (!selectedDistrict?.taluks) return [];
    return selectedDistrict.taluks.filter((t) => {
      return (
        t.name.toLowerCase().includes(talukSearch.toLowerCase()) ||
        t.nameKn.includes(talukSearch)
      );
    });
  }, [selectedDistrict, talukSearch]);

  // Filtered View Data Works for selected District + Taluk + Department Sector
  const filteredWorks = useMemo(() => {
    if (!selectedDistrict || !selectedTaluk) return [];

    let works = TALUK_SECTOR_WORKS.filter((w) => {
      const matchDistrict = w.districtId === selectedDistrict.id;
      // If project specifically belongs to selected taluk, or fallback to district matching if sample data
      const matchTaluk = w.talukId === selectedTaluk.id || w.talukId?.includes(selectedTaluk.id);
      return matchDistrict && matchTaluk;
    });

    // If specific taluk has no exact sample projects, fall back to district projects so the voter can always view data!
    if (works.length === 0) {
      works = TALUK_SECTOR_WORKS.filter((w) => w.districtId === selectedDistrict.id);
    }

    if (selectedSector !== 'ALL') {
      works = works.filter((w) => w.departmentCode === selectedSector);
    }

    return works;
  }, [selectedDistrict, selectedTaluk, selectedSector]);

  // Handle District selection
  const handleSelectDistrict = (dist) => {
    setSelectedDistrict(dist);
    setSelectedTaluk(dist.taluks?.[0] || null);
    setSelectedSector('ALL');
    setTalukSearch('');
  };

  // Quick shortcut: Jump to Belagavi Urban (Resident Voter Home)
  const handleJumpToHomeTaluk = () => {
    const bel = KARNATAKA_DISTRICTS.find((d) => d.id === 'belagavi');
    if (bel) {
      setSelectedDistrict(bel);
      const urb = bel.taluks.find((t) => t.id === 'belagavi-urban');
      setSelectedTaluk(urb || bel.taluks[0]);
      setSelectedSector('ALL');
    }
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '90vh', paddingBottom: '5rem' }}>
      {/* 1. Official Citizen Auditor Identity Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, #0a2540 0%, #0f3460 100%)',
          color: '#ffffff',
          padding: '2rem 0',
          borderBottom: '4px solid #f59e0b',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            {/* Citizen Identity Details */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '12px',
                  backgroundColor: '#f59e0b',
                  color: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
                }}
              >
                <Vote size={32} />
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.45rem', fontWeight: 900, margin: 0, color: '#ffffff' }}>
                    {user?.name || 'Anand Kulkarni (Citizen Social Auditor)'}
                  </h1>
                  <span
                    style={{
                      backgroundColor: '#10b981',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                    }}
                  >
                    <CheckCircle2 size={12} /> {t('electoralRollStatus')}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.82rem',
                    color: '#cbd5e1',
                    marginTop: '0.35rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <span>
                    <strong>{t('voterIdLabel')}:</strong>{' '}
                    <span style={{ color: '#38bdf8', fontFamily: 'monospace', fontWeight: 700 }}>
                      KA/08/042/198234
                    </span>
                  </span>
                  <span>•</span>
                  <span>
                    <strong>{t('constituencyLabel')}:</strong> 011 - Belagavi Dakshin (ಬೆಳಗಾವಿ ದಕ್ಷಿಣ)
                  </span>
                  <span>•</span>
                  <span>
                    <strong>Resident Area:</strong> Belagavi Urban Taluk, Karnataka
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Fast Jump to Resident Taluk */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleJumpToHomeTaluk}
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#0f172a',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.55rem 1rem',
                  fontSize: '0.82rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <MapPin size={15} /> Jump to My Home Taluk (Belagavi)
              </button>

              <Link
                to="/file-complaint"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.25)',
                  color: '#fca5a5',
                  border: '1px solid #ef4444',
                  borderRadius: '6px',
                  padding: '0.55rem 1rem',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  textDecoration: 'none',
                }}
              >
                <AlertTriangle size={15} /> File Taluk Grievance
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Breadcrumb Navigation Strip */}
      <section style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '0.75rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.85rem' }}>
            <span style={{ color: '#64748b', fontWeight: 600 }}>Active Audit Scope:</span>
            <span
              onClick={() => {}}
              style={{
                backgroundColor: '#f1f5f9',
                color: '#0f172a',
                padding: '0.2rem 0.6rem',
                borderRadius: '4px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              🏛️ Karnataka (31 Districts)
            </span>
            <ChevronRight size={15} color="#94a3b8" />
            <span
              style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                padding: '0.2rem 0.6rem',
                borderRadius: '4px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              📍 {selectedDistrict.name} ({selectedDistrict.nameKn})
            </span>
            <ChevronRight size={15} color="#94a3b8" />
            <span
              style={{
                backgroundColor: '#fef3c7',
                color: '#b45309',
                padding: '0.2rem 0.6rem',
                borderRadius: '4px',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              📌 Taluk: {selectedTaluk ? `${selectedTaluk.name} (${selectedTaluk.nameKn})` : 'All'}
            </span>
            {selectedSector !== 'ALL' && (
              <>
                <ChevronRight size={15} color="#94a3b8" />
                <span
                  style={{
                    backgroundColor: '#ecfdf5',
                    color: '#059669',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '4px',
                    fontWeight: 800,
                  }}
                >
                  🏢 Sector: {selectedSector}
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: '2rem' }}>
        {/* SUMMARY STATS BAR */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div className="card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #0284c7' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              {t('totalDistricts')}
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0f172a', marginTop: '0.2rem' }}>
              31 Districts
            </div>
            <div style={{ fontSize: '0.74rem', color: '#0284c7' }}>All 31 Karnataka Revenue Districts</div>
          </div>

          <div className="card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Selected District Taluks
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0f172a', marginTop: '0.2rem' }}>
              {selectedDistrict.taluks?.length || 14} Taluks
            </div>
            <div style={{ fontSize: '0.74rem', color: '#d97706' }}>In {selectedDistrict.name} District</div>
          </div>

          <div className="card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #10b981' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Sanctioned Outlay (Taluk)
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0f172a', marginTop: '0.2rem' }}>
              ₹ {selectedTaluk?.totalSanctionedCr || selectedDistrict.totalSanctionedCr} Cr
            </div>
            <div style={{ fontSize: '0.74rem', color: '#10b981' }}>Tracked State Treasury Funds</div>
          </div>

          <div className="card" style={{ padding: '1rem 1.25rem', borderLeft: '4px solid #8b5cf6' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
              Inspection Records Ready
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#8b5cf6', marginTop: '0.2rem' }}>
              {filteredWorks.length} Verified
            </div>
            <div style={{ fontSize: '0.74rem', color: '#6d28d9' }}>With Geotag Photos & Proofs</div>
          </div>
        </div>

        {/* =========================================================================
            STEP 1: AREA-WISE DISTRIBUTION (EVERY DISTRICT OF KARNATAKA)
        ========================================================================== */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              borderBottom: '1px solid #e2e8f0',
              paddingBottom: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Step 1 of 4 • Area Selection
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0.15rem 0' }}>
                {t('selectDistrict')} (ಕರ್ನಾಟಕದ 31 ಜಿಲ್ಲೆಗಳು)
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.84rem', margin: 0 }}>
                Select any district of Karnataka to inspect all its taluks, department works, and physical progress.
              </p>
            </div>

            {/* Region Filter Chips */}
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {REGIONS.slice(0, 5).map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setSelectedRegion(reg)}
                  style={{
                    backgroundColor: selectedRegion === reg ? '#0284c7' : '#f1f5f9',
                    color: selectedRegion === reg ? '#ffffff' : '#334155',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '0.3rem 0.65rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>

          {/* District Search Input */}
          <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
            <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search Karnataka District (Belagavi, Bengaluru, Mysuru, Dharwad, Kalaburagi... / ಬೆಳಗಾವಿ)..."
              value={districtSearch}
              onChange={(e) => setDistrictSearch(e.target.value)}
              style={{ paddingLeft: '2.5rem', fontSize: '0.88rem' }}
            />
          </div>

          {/* 31 Karnataka Districts Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '0.85rem',
              maxHeight: '380px',
              overflowY: 'auto',
              paddingRight: '0.25rem',
            }}
          >
            {filteredDistricts.map((d) => {
              const isSelected = selectedDistrict.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleSelectDistrict(d)}
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #0284c7' : '1px solid #e2e8f0',
                    backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                    boxShadow: isSelected ? '0 4px 12px rgba(2, 132, 199, 0.15)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.92rem', color: isSelected ? '#0284c7' : '#0f172a' }}>
                      {d.name}
                    </span>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        backgroundColor: isSelected ? '#0284c7' : '#f1f5f9',
                        color: isSelected ? '#ffffff' : '#64748b',
                        padding: '0.15rem 0.4rem',
                        borderRadius: '4px',
                      }}
                    >
                      {d.taluks?.length || 10} Taluks
                    </span>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: '#0369a1', fontWeight: 600, marginTop: '0.15rem' }}>
                    {d.nameKn}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#64748b', marginTop: '0.45rem' }}>
                    <span>{d.activeProjectsCount} Works</span>
                    <strong style={{ color: '#0f172a' }}>₹{d.totalSanctionedCr} Cr</strong>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            STEP 2: TALUKS OF THE SELECTED DISTRICT
        ========================================================================== */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              borderBottom: '1px solid #e2e8f0',
              paddingBottom: '1rem',
              marginBottom: '1.25rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Step 2 of 4 • Taluk / Block Selection
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0.15rem 0' }}>
                Taluks in {selectedDistrict.name} District ({selectedDistrict.nameKn} ಜಿಲ್ಲೆಯ ತಾಲೂಕುಗಳು)
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.84rem', margin: 0 }}>
                Select a taluk to filter active works by department sector and view geo-tagged verification proofs.
              </p>
            </div>

            {/* Quick Taluk Filter Input */}
            <div style={{ minWidth: '220px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Filter Taluk (e.g. Belagavi Urban, Gokak, Saundatti)..."
                value={talukSearch}
                onChange={(e) => setTalukSearch(e.target.value)}
                style={{ fontSize: '0.82rem', padding: '0.4rem 0.75rem' }}
              />
            </div>
          </div>

          {/* Taluks Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.85rem' }}>
            {filteredTaluks.map((tItem) => {
              const isSelected = selectedTaluk?.id === tItem.id;
              return (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setSelectedTaluk(tItem)}
                  style={{
                    textAlign: 'left',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    border: isSelected ? '2px solid #f59e0b' : '1px solid #e2e8f0',
                    backgroundColor: isSelected ? '#fffbeb' : '#ffffff',
                    boxShadow: isSelected ? '0 4px 12px rgba(245, 158, 11, 0.15)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: '0.9rem', color: isSelected ? '#b45309' : '#0f172a' }}>
                    {tItem.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#d97706', fontWeight: 600 }}>
                    {tItem.nameKn}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b', marginTop: '0.45rem' }}>
                    <span>{tItem.projectsCount} Works</span>
                    <strong>₹{tItem.totalSanctionedCr} Cr</strong>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            STEP 3: DEPARTMENT SECTORS IN SELECTED TALUK
        ========================================================================== */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 4px 14px rgba(0,0,0,0.04)' }}>
          <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Step 3 of 4 • Department Sector Filter
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0.15rem 0' }}>
              Department Sectors in {selectedTaluk?.name || selectedDistrict.name} ({selectedTaluk?.nameKn || selectedDistrict.nameKn})
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.84rem', margin: 0 }}>
              Classify and view projects under Healthcare, Family Welfare, Education, PWD, and Irrigation.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {SECTORS.map((sec) => {
              const IconComp = sec.icon;
              const isSelected = selectedSector === sec.code;
              return (
                <button
                  key={sec.code}
                  type="button"
                  onClick={() => setSelectedSector(sec.code)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.55rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: isSelected ? '2px solid #0284c7' : '1px solid #cbd5e1',
                    backgroundColor: isSelected ? '#0284c7' : '#ffffff',
                    color: isSelected ? '#ffffff' : '#334155',
                    boxShadow: isSelected ? '0 2px 6px rgba(2, 132, 199, 0.3)' : 'none',
                  }}
                >
                  <IconComp size={16} />
                  <span>{language === 'kn' ? sec.labelKn : sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            STEP 4: VIEW DATA ONLY (GEOTAG PHOTOS & PROOFS OF DOCUMENTS)
        ========================================================================== */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backgroundColor: '#ecfdf5',
                  color: '#059669',
                  padding: '0.2rem 0.65rem',
                  borderRadius: '4px',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  marginBottom: '0.25rem',
                }}
              >
                <Eye size={13} /> {t('viewDataOnly')}
              </div>
              <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                Audited Works in {selectedTaluk?.name || selectedDistrict.name}
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.86rem', marginTop: '0.2rem' }}>
                Showing verified on-site field inspection records, GPS geo-tagged photos, and digitally signed government proof documents.
              </p>
            </div>

            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0284c7' }}>
              Showing {filteredWorks.length} Verified Works
            </div>
          </div>

          {filteredWorks.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
              <Layers size={40} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontSize: '1.15rem', color: '#0f172a' }}>No Works Found for the Selected Department</h3>
              <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                Try selecting "All Sectors" or switch to Belagavi Urban taluk to view comprehensive geo-tagged audits.
              </p>
              <button
                type="button"
                onClick={() => setSelectedSector('ALL')}
                className="btn btn-secondary"
                style={{ marginTop: '0.75rem' }}
              >
                Reset Sector Filter
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {filteredWorks.map((work) => {
                const outlayCr = (work.sanctionedBudget / 10000000).toFixed(2);
                const spentCr = (work.spentBudget / 10000000).toFixed(2);
                const balanceCr = (work.balanceInTreasury / 10000000).toFixed(2);

                return (
                  <div
                    key={work.id}
                    className="card"
                    style={{
                      borderTop: '4px solid #0284c7',
                      padding: '1.75rem',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.06)',
                    }}
                  >
                    {/* Work Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                      <div style={{ flex: 1, minWidth: '280px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              backgroundColor: '#e0f2fe',
                              color: '#0369a1',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '4px',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                            }}
                          >
                            {work.departmentCode} • {work.departmentCategory}
                          </span>
                          <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                            Code: {work.projectCode}
                          </span>
                          <Badge status={work.status} />
                        </div>

                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.35, marginBottom: '0.25rem' }}>
                          {language === 'kn' && work.titleKn ? work.titleKn : work.title}
                        </h3>
                        <div style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 600, marginBottom: '0.5rem' }}>
                          🏛️ {work.schemeName} | Sanction Order: <code>{work.sanctionOrderNo}</code>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: '#64748b', lineHeight: 1.5, margin: 0 }}>
                          {work.description}
                        </p>
                      </div>

                      {/* Financial Card */}
                      <div
                        style={{
                          backgroundColor: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '10px',
                          padding: '0.85rem 1.15rem',
                          minWidth: '240px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.35rem' }}>
                          <span>Sanctioned: <strong>₹{outlayCr} Cr</strong></span>
                          <span>Spent: <strong>₹{spentCr} Cr</strong></span>
                        </div>
                        <div className="progress-bar-bg" style={{ height: '8px', marginBottom: '0.45rem' }}>
                          <div className="progress-bar-fill" style={{ width: `${work.overallProgress}%`, backgroundColor: '#10b981' }}></div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#64748b' }}>
                          <span>Progress: <strong style={{ color: '#059669' }}>{work.overallProgress}%</strong></span>
                          <span>Treasury Balance: <strong>₹{balanceCr} Cr</strong></span>
                        </div>
                      </div>
                    </div>

                    {/* Contractor & Officer Meta */}
                    <div
                      style={{
                        backgroundColor: '#f8fafc',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '6px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        fontSize: '0.78rem',
                        color: '#475569',
                        marginBottom: '1.25rem',
                        border: '1px solid #f1f5f9',
                      }}
                    >
                      <div>
                        <strong>Contractor:</strong> {work.contractor.name} ({work.contractor.licenseNo})
                      </div>
                      <div>
                        <strong>Nodal Officer:</strong> {work.contractor.nodalOfficer} | 📞 {work.contractor.officePhone}
                      </div>
                      <div>
                        <strong>Location:</strong> {work.talukName}, {work.districtName} District
                      </div>
                    </div>

                    {/* =========================================================
                        SUB-SECTION A: 📸 GEO-TAGGED PHOTOS (VIEW DATA ONLY)
                    ========================================================== */}
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                        <Camera size={16} color="#0284c7" />
                        <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                          {t('geotagPhotosTitle')} ({work.geotagPhotos.length})
                        </h4>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          — Physical proof with satellite DGPS coordinates
                        </span>
                      </div>

                      {work.geotagPhotos.length === 0 ? (
                        <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                          No geo-tagged photo updates uploaded yet for this stage.
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
                          {work.geotagPhotos.map((photo) => (
                            <div
                              key={photo.id}
                              style={{
                                border: '1px solid #cbd5e1',
                                borderRadius: '10px',
                                overflow: 'hidden',
                                backgroundColor: '#ffffff',
                              }}
                            >
                              {/* Geo Photo Canvas / SVG Preview */}
                              <div
                                style={{
                                  position: 'relative',
                                  height: '170px',
                                  backgroundColor: '#0f172a',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                }}
                                onClick={() => setActivePhotoModal({ photo, work })}
                              >
                                <img
                                  src={photo.svgEvidenceUrl}
                                  alt={photo.title}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'contain',
                                    background: '#ffffff',
                                  }}
                                />

                                {/* Geo Overlay Badge on top */}
                                <div
                                  style={{
                                    position: 'absolute',
                                    top: '8px',
                                    left: '8px',
                                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                                    color: '#38bdf8',
                                    padding: '0.2rem 0.5rem',
                                    borderRadius: '4px',
                                    fontSize: '0.68rem',
                                    fontWeight: 800,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.25rem',
                                  }}
                                >
                                  <Compass size={11} /> {photo.latitude}, {photo.longitude}
                                </div>

                                <div
                                  style={{
                                    position: 'absolute',
                                    bottom: '8px',
                                    right: '8px',
                                    backgroundColor: '#10b981',
                                    color: '#ffffff',
                                    padding: '0.15rem 0.45rem',
                                    borderRadius: '4px',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                  }}
                                >
                                  {photo.statusBadge}
                                </div>
                              </div>

                              {/* Photo Details Box */}
                              <div style={{ padding: '0.85rem' }}>
                                <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#0f172a', marginBottom: '0.25rem' }}>
                                  {language === 'kn' && photo.titleKn ? photo.titleKn : photo.title}
                                </div>
                                <div style={{ fontSize: '0.74rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.35rem' }}>
                                  <Calendar size={12} color="#0284c7" /> {photo.capturedAt}
                                </div>
                                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                                  <strong>Officer:</strong> {photo.verifiedOfficer} | {photo.device}
                                </div>

                                <div style={{ marginTop: '0.65rem' }}>
                                  <button
                                    type="button"
                                    onClick={() => setActivePhotoModal({ photo, work })}
                                    style={{
                                      width: '100%',
                                      backgroundColor: '#f0f9ff',
                                      color: '#0284c7',
                                      border: '1px solid #bae6fd',
                                      borderRadius: '6px',
                                      padding: '0.35rem 0.75rem',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '0.35rem',
                                    }}
                                  >
                                    <Eye size={13} /> View Full-Screen Geo-Tag &amp; Map Coordinates
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* =========================================================
                        SUB-SECTION B: 📄 PROOFS OF DOCUMENTS (VIEW DATA ONLY)
                    ========================================================== */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                        <FileCheck size={16} color="#10b981" />
                        <h4 style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                          {t('proofDocumentsTitle')} ({work.proofDocuments.length})
                        </h4>
                        <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          — State sanction orders, MB book extracts &amp; lab tests
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '0.85rem' }}>
                        {work.proofDocuments.map((doc) => (
                          <div
                            key={doc.id}
                            style={{
                              backgroundColor: '#ffffff',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              padding: '0.85rem 1rem',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '0.75rem',
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
                                <FileText size={14} color="#0284c7" />
                                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase' }}>
                                  {doc.documentType}
                                </span>
                              </div>
                              <div style={{ fontWeight: 800, fontSize: '0.85rem', color: '#0f172a', lineHeight: 1.3 }}>
                                {language === 'kn' && doc.titleKn ? doc.titleKn : doc.title}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.25rem' }}>
                                Issued: {doc.issueDate} • Code: <code>{doc.verificationCode}</code>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setActiveDocModal({ doc, work })}
                              style={{
                                backgroundColor: '#ecfdf5',
                                color: '#059669',
                                border: '1px solid #a7f3d0',
                                borderRadius: '6px',
                                padding: '0.45rem 0.75rem',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                              }}
                            >
                              <Eye size={13} /> View Proof
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Citizen Action Footer */}
                    <div
                      style={{
                        marginTop: '1.25rem',
                        borderTop: '1px dashed #cbd5e1',
                        paddingTop: '0.85rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Notice a discrepancy between the geo-photos and ground reality in your taluk?
                      </span>

                      <Link
                        to={`/file-complaint?projectCode=${work.projectCode}&district=${work.districtName}&taluk=${work.talukName}`}
                        style={{
                          backgroundColor: '#fef2f2',
                          color: '#b91c1c',
                          border: '1px solid #fecaca',
                          borderRadius: '6px',
                          padding: '0.35rem 0.85rem',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          textDecoration: 'none',
                        }}
                      >
                        <AlertTriangle size={14} /> Report Discrepancy on this Taluk Work &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          MODAL 1: HIGH-RES GEOTAG PHOTO INSPECTION VIEWER
      ========================================================================== */}
      {activePhotoModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
          onClick={() => setActivePhotoModal(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '850px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                backgroundColor: '#0f294a',
                color: '#ffffff',
                padding: '1rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 800, textTransform: 'uppercase' }}>
                  Geo-Tagged Field Inspection Proof
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.15rem 0' }}>
                  {activePhotoModal.photo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePhotoModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '0.25rem',
                }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.25rem' }}>
              {/* Photo Display with GPS Watermark */}
              <div
                style={{
                  position: 'relative',
                  backgroundColor: '#f1f5f9',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: '1px solid #cbd5e1',
                  marginBottom: '1rem',
                  minHeight: '280px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={activePhotoModal.photo.svgEvidenceUrl}
                  alt={activePhotoModal.photo.title}
                  style={{ width: '100%', maxHeight: '420px', objectFit: 'contain' }}
                />

                {/* GPS Watermark Plate in Corner */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    color: '#ffffff',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '6px',
                    fontSize: '0.74rem',
                    borderLeft: '4px solid #10b981',
                  }}
                >
                  <div style={{ fontWeight: 800, color: '#38bdf8' }}>
                    GPS: {activePhotoModal.photo.latitude}, {activePhotoModal.photo.longitude}
                  </div>
                  <div>Captured: {activePhotoModal.photo.capturedAt}</div>
                  <div>Device: {activePhotoModal.photo.device}</div>
                  <div style={{ color: '#34d399', fontWeight: 700 }}>
                    {activePhotoModal.photo.statusBadge}
                  </div>
                </div>
              </div>

              {/* Verified Inspection Information Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.75rem',
                  fontSize: '0.8rem',
                  backgroundColor: '#f8fafc',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>Verifying Officer:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{activePhotoModal.photo.verifiedOfficer}</div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Inspection Stage:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{activePhotoModal.photo.inspectionStage}</div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Taluk &amp; District:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>
                    {activePhotoModal.work.talukName}, {activePhotoModal.work.districtName}
                  </div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Project Code:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{activePhotoModal.work.projectCode}</div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{
                backgroundColor: '#f1f5f9',
                padding: '0.75rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <a
                href={activePhotoModal.photo.svgEvidenceUrl}
                download
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
              >
                <Download size={14} /> Download Original Photo Plate
              </a>

              <button
                type="button"
                onClick={() => setActivePhotoModal(null)}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '0.4rem 1.2rem' }}
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL 2: OFFICIAL PROOF DOCUMENT VIEWER
      ========================================================================== */}
      {activeDocModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
          onClick={() => setActiveDocModal(null)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '850px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                backgroundColor: '#0f294a',
                color: '#ffffff',
                padding: '1rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.72rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>
                  ✓ Official Government Document Proof
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0.15rem 0' }}>
                  {activeDocModal.doc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDocModal(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '0.25rem',
                }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Document Preview Area */}
            <div style={{ padding: '1.25rem' }}>
              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  padding: '1rem',
                  maxHeight: '440px',
                  overflowY: 'auto',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={activeDocModal.doc.fileUrl}
                  alt={activeDocModal.doc.title}
                  style={{ width: '100%', maxWidth: '720px', height: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </div>

              {/* Doc Metadata */}
              <div
                style={{
                  marginTop: '1rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.75rem',
                  fontSize: '0.8rem',
                  backgroundColor: '#f1f5f9',
                  padding: '0.85rem',
                  borderRadius: '8px',
                }}
              >
                <div>
                  <span style={{ color: '#64748b' }}>Issuing Authority:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{activeDocModal.doc.issuingAuthority}</div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Date of Issue:</span>
                  <div style={{ fontWeight: 700, color: '#0f172a' }}>{activeDocModal.doc.issueDate}</div>
                </div>
                <div>
                  <span style={{ color: '#64748b' }}>Verification Hash/Code:</span>
                  <div style={{ fontWeight: 700, color: '#0284c7' }}>{activeDocModal.doc.verificationCode}</div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{
                backgroundColor: '#f1f5f9',
                padding: '0.75rem 1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <a
                href={activeDocModal.doc.fileUrl}
                download
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
              >
                <Download size={14} /> Download Verified Document
              </a>

              <button
                type="button"
                onClick={() => setActiveDocModal(null)}
                className="btn btn-primary"
                style={{ fontSize: '0.8rem', padding: '0.4rem 1.2rem' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VotingCitizenDashboard;

