import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  IndianRupee,
  HardHat,
  FileSpreadsheet,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Eye,
  Camera,
  MapPin,
  Clock,
  Building2,
  HeartPulse,
  Users,
  GraduationCap,
  Droplets,
  Trees,
  Vote,
  Compass,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import { projectService } from '../services/projectService';
import { fundService } from '../services/fundService';
import { dummyProjects, dummyComplaints, dummyDepartments } from '../data/dummyData';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const getHomeDeptIcon = (iconName, size = 22) => {
  switch (iconName) {
    case 'HeartPulse':
      return <HeartPulse size={size} />;
    case 'Users':
      return <Users size={size} />;
    case 'GraduationCap':
      return <GraduationCap size={size} />;
    case 'HardHat':
      return <HardHat size={size} />;
    case 'Droplets':
      return <Droplets size={size} />;
    case 'Trees':
    case 'TreePine':
      return <Trees size={size} />;
    default:
      return <Building2 size={size} />;
  }
};

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [stats, setStats] = useState({
    totalBudget: '₹ 227.7 Cr',
    spentBudget: '₹ 179.4 Cr',
    totalProjects: '5 Active',
    resolutionRate: '94.2%',
  });
  const [featuredProjects, setFeaturedProjects] = useState(dummyProjects.slice(0, 4));
  const { t, language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    fundService
      .getTransparencyStats()
      .then((res) => {
        if (res.data) {
          const f = res.data.financials;
          setStats({
            totalBudget: `₹ ${(f.totalSanctionedBudget / 10000000).toFixed(1)} Cr`,
            spentBudget: `₹ ${(f.totalSpentBudget / 10000000).toFixed(1)} Cr`,
            totalProjects: `${f.totalProjects} Public Works`,
            resolutionRate: res.data.complaints?.resolutionRate || '94%',
          });
        }
      })
      .catch(() => {});

    projectService
      .getAll({ limit: 4 })
      .then((res) => {
        if (res.data && res.data.length > 0) {
          setFeaturedProjects(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.append('search', searchTerm.trim());
    if (selectedCategory !== 'All Categories') params.append('department', selectedCategory);
    navigate(`/projects?${params.toString()}`);
  };

  return (
    <div>
      {/* =========================================================================
          NATIONAL & STATE PORTAL HERO BANNER (STYLED LIKE INDIA.GOV.IN & SSP)
      ========================================================================== */}
      <section
        style={{
          background: 'radial-gradient(circle at 50% 20%, #1e3a8a 0%, #0f172a 75%, #050b14 100%)',
          color: '#ffffff',
          padding: '3.5rem 0 5rem',
          position: 'relative',
          borderBottom: '4px solid #ea580c',
        }}
      >
        <div className="container" style={{ textAlign: 'center', maxWidth: '980px' }}>
          {/* Welcome Alert for Authenticated Voting Citizen */}
          {isAuthenticated && user?.role === 'citizen' && (
            <div
              style={{
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                border: '1px solid #10b981',
                color: '#a7f3d0',
                padding: '0.65rem 1.25rem',
                borderRadius: '8px',
                fontSize: '0.86rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '1.5rem',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.2)',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} color="#34d399" />
                <span>
                  Welcome, <strong>{user.name}</strong> • Authenticated Voting Citizen ({user.district || 'Belagavi'} - {user.taluk || 'Belagavi Urban'})
                </span>
              </div>
              <Link
                to="/citizen-dashboard"
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#0f172a',
                  padding: '0.35rem 0.85rem',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 900,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                }}
              >
                <Vote size={14} /> Open Area Audit →
              </Link>
            </div>
          )}

          {/* Central Ashoka Lion Capital (Satyameva Jayate) Emblem SVG */}
          <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'center' }}>
            <svg
              width="64"
              height="78"
              viewBox="0 0 100 130"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="National Emblem of India"
            >
              <circle cx="50" cy="38" r="30" fill="#ffffff" fillOpacity="0.1" />
              <path d="M30 35 Q50 15 70 35 Q65 60 50 62 Q35 60 30 35 Z" fill="#fbbf24" />
              <circle cx="42" cy="32" r="3" fill="#ffffff" />
              <circle cx="58" cy="32" r="3" fill="#ffffff" />
              <rect x="25" y="65" width="50" height="8" rx="2" fill="#ffffff" />
              <circle cx="50" cy="85" r="14" stroke="#ffffff" strokeWidth="3" fill="#000080" />
              <circle cx="50" cy="85" r="3" fill="#ffffff" />
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="50"
                  y1="85"
                  x2={50 + 13 * Math.cos((i * Math.PI) / 6)}
                  y2={85 + 13 * Math.sin((i * Math.PI) / 6)}
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
              ))}
              <rect x="18" y="104" width="64" height="10" rx="3" fill="#fbbf24" />
              <text x="50" y="125" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#ffffff" letterSpacing="1">
                सत्यमेव जयते
              </text>
            </svg>
          </div>

          {/* Portal Title & Domain Subtext */}
          <div style={{ marginBottom: '0.4rem' }}>
            <h1
              style={{
                fontSize: '3rem',
                fontWeight: 900,
                lineHeight: 1.15,
                letterSpacing: '-0.03em',
                margin: 0,
                color: '#ffffff',
                textShadow: '0 2px 10px rgba(0,0,0,0.5)',
              }}
            >
              mahitsetu.<span style={{ color: '#38bdf8' }}>karnataka</span>.gov.in
            </h1>
          </div>

          <div
            style={{
              fontSize: '1.25rem',
              fontWeight: 800,
              color: '#f59e0b',
              marginBottom: '0.5rem',
            }}
          >
            {t('portalSubtitle')}
          </div>

          <p
            style={{
              fontSize: '1rem',
              color: '#94a3b8',
              lineHeight: 1.5,
              marginBottom: '2rem',
              maxWidth: '740px',
              margin: '0 auto 2rem',
            }}
          >
            Where Public Development Fund Information, Geotagged Field Evidence &amp; Citizen Social Audits Converge.
          </p>

          {/* Central Government Search Bar (india.gov.in style) */}
          <form
            onSubmit={handleSearch}
            style={{
              display: 'flex',
              alignItems: 'center',
              maxWidth: '820px',
              margin: '0 auto',
              background: '#ffffff',
              borderRadius: '8px',
              boxShadow: '0 16px 36px rgba(0,0,0,0.4)',
              overflow: 'hidden',
              padding: '3px',
              flexWrap: 'wrap',
            }}
          >
            {/* Search Icon & Keyword Input */}
            <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: '260px', paddingLeft: '0.85rem' }}>
              <Search size={20} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search for projects, flyovers, canals, schools, hospitals, or districts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  padding: '0.75rem 0.65rem',
                  color: '#0f172a',
                  background: 'transparent',
                }}
              />
            </div>

            {/* Category Dropdown */}
            <div style={{ borderLeft: '1px solid #e2e8f0', padding: '0 0.5rem' }}>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.86rem',
                  color: '#475569',
                  fontWeight: 600,
                  backgroundColor: 'transparent',
                  padding: '0.6rem 0.4rem',
                  cursor: 'pointer',
                }}
              >
                <option value="All Categories">All Categories ⌵</option>
                <option value="KA-PWD">🏗️ PWD &amp; Highways</option>
                <option value="KA-HLTH">🏥 Healthcare &amp; Hospitals</option>
                <option value="KA-EDU">🎓 School Education</option>
                <option value="KA-WRD">💧 Water Resources</option>
                <option value="KA-FW">👶 Family Welfare</option>
                <option value="KA-RDPR">🌾 Rural Development</option>
              </select>
            </div>

            {/* Saffron / Red Action Search Button */}
            <button
              type="submit"
              style={{
                backgroundColor: '#dc2626',
                color: '#ffffff',
                border: 'none',
                padding: '0.75rem 1.85rem',
                fontSize: '0.96rem',
                fontWeight: 800,
                cursor: 'pointer',
                borderRadius: '6px',
                transition: 'background-color 0.2s',
              }}
            >
              Search
            </button>
          </form>

          {/* Trending Searches Row (india.gov.in style) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              marginTop: '1.25rem',
              flexWrap: 'wrap',
              fontSize: '0.78rem',
              color: '#94a3b8',
            }}
          >
            <span style={{ fontWeight: 700, color: '#f59e0b' }}>Trending Searches:</span>
            {[
              { label: 'Belagavi Smart Ring Road', dept: 'KA-PWD' },
              { label: 'BIMS Super-Specialty Hospital', dept: 'KA-HLTH' },
              { label: 'Samagra Shiksha Smart Schools', dept: 'KA-EDU' },
              { label: 'Malaprabha Right Bank Canal', dept: 'KA-WRD' },
              { label: 'Jal Jeevan Water Grid', dept: 'KA-RDPR' },
            ].map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => {
                  setSearchTerm(tag.label);
                  setSelectedCategory(tag.dept);
                  navigate(`/projects?search=${encodeURIComponent(tag.label)}&department=${tag.dept}`);
                }}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '4px',
                  padding: '0.2rem 0.55rem',
                  cursor: 'pointer',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                }}
              >
                {tag.label}
              </button>
            ))}
          </div>

          {/* HIGH-IMPACT GATEWAY: VOTING CITIZEN SOCIAL AUDIT LAUNCHER */}
          <div
            style={{
              marginTop: '2.5rem',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              border: '2px solid #f59e0b',
              borderRadius: '12px',
              padding: '1.25rem 1.75rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              textAlign: 'left',
              boxShadow: '0 8px 24px rgba(245, 158, 11, 0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '10px',
                  backgroundColor: '#f59e0b',
                  color: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)',
                }}
              >
                <Vote size={26} />
              </div>
              <div>
                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#ffffff' }}>
                  Karnataka Voting Citizen Social Audit Portal
                </div>
                <div style={{ fontSize: '0.84rem', color: '#fef08a' }}>
                  First select any of Karnataka's 31 districts, drill down to every taluk, filter by department sector, and inspect geo-tagged photos &amp; proof documents.
                </div>
              </div>
            </div>

            <Link
              to="/citizen-dashboard"
              style={{
                backgroundColor: '#f59e0b',
                color: '#0f172a',
                padding: '0.65rem 1.35rem',
                borderRadius: '8px',
                fontWeight: 900,
                fontSize: '0.9rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
              }}
            >
              Open Voting Citizen Audit &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Transparency Stats Grid */}
      <section
        className="container"
        style={{
          position: 'relative',
          zIndex: 20,
          marginTop: '-2.75rem',
        }}
      >
        <div className="grid-cols-4">
          <StatCard
            icon={IndianRupee}
            label="Sanctioned Outlay"
            value={stats.totalBudget}
            subtext="Approved in State Sanction Orders"
            color="#0284c7"
          />
          <StatCard
            icon={FileSpreadsheet}
            label="Funds Disbursed"
            value={stats.spentBudget}
            subtext="Tracked expenditure audits"
            color="#10b981"
          />
          <StatCard
            icon={HardHat}
            label="Active Projects"
            value={stats.totalProjects}
            subtext="Monitored in real-time"
            color="#f59e0b"
          />
          <StatCard
            icon={CheckCircle2}
            label="Complaint Redressal"
            value={stats.resolutionRate}
            subtext="Reported discrepancies rectified"
            color="#8b5cf6"
          />
        </div>
      </section>

      {/* SECTION: BROWSE BY GOVERNMENT DEPARTMENT */}
      <section className="container" style={{ marginTop: '3.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--primary)',
                fontWeight: 700,
                fontSize: '0.85rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: '0.25rem',
              }}
            >
              <Building2 size={16} /> CIVIC CLASSIFICATION &amp; LINE DEPARTMENTS
            </div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--secondary)', margin: 0 }}>
              Browse Public Projects by Department
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem', maxWidth: '680px' }}>
              Classify and audit government development works across <strong>Healthcare</strong>, <strong>Family Welfare</strong>, <strong>Education</strong>, <strong>Public Works (PWD)</strong>, and other key divisions.
            </p>
          </div>
          <Link
            to="/departments"
            className="btn btn-secondary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            All Departments Directory <ArrowRight size={15} />
          </Link>
        </div>

        {/* 6 Department Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {dummyDepartments.map((dept) => {
            const outlayCr = (dept.annualBudget / 10000000).toFixed(1);
            return (
              <div
                key={dept._id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '1.35rem',
                  borderTop: `4px solid ${dept.color || 'var(--primary)'}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        backgroundColor: `${dept.color}18`,
                        color: dept.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {getHomeDeptIcon(dept.iconName, 22)}
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        backgroundColor: '#f1f5f9',
                        color: '#334155',
                        padding: '0.25rem 0.55rem',
                        borderRadius: '6px',
                        border: '1px solid #e2e8f0',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {dept.code}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary)', marginBottom: '0.35rem', lineHeight: 1.35 }}>
                    {dept.name}
                  </h3>

                  <div style={{ fontSize: '0.775rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
                    {dept.category}
                  </div>

                  <p style={{ fontSize: '0.825rem', color: '#64748b', lineHeight: 1.5, marginBottom: '1rem', minHeight: '2.5rem' }}>
                    {dept.description?.length > 115 ? `${dept.description.substring(0, 115)}...` : dept.description}
                  </p>

                  {/* Financial Stats Bar */}
                  <div
                    style={{
                      background: '#f8fafc',
                      borderRadius: '8px',
                      padding: '0.6rem 0.75rem',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.5rem',
                      marginBottom: '1rem',
                      fontSize: '0.775rem',
                      border: '1px solid #edf2f7',
                    }}
                  >
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 600 }}>Sanctioned Outlay</div>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.85rem' }}>₹{outlayCr} Cr</div>
                    </div>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: 600 }}>Active Projects</div>
                      <div style={{ fontWeight: 800, color: dept.color || 'var(--primary)', fontSize: '0.85rem' }}>
                        {dept.activeProjectsCount} Works
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Links */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '0.75rem',
                    gap: '0.5rem',
                  }}
                >
                  <Link
                    to={`/projects?department=${dept.code}`}
                    style={{
                      color: 'var(--primary)',
                      fontSize: '0.825rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      textDecoration: 'none',
                    }}
                  >
                    Explore Projects <ArrowRight size={14} />
                  </Link>

                  <Link
                    to={`/departments?category=${encodeURIComponent(dept.category)}`}
                    style={{
                      color: '#64748b',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                      backgroundColor: '#f1f5f9',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                    }}
                  >
                    Dept Details &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DEMO HIGHLIGHT: Sample Discrepancy & Grievance Reports */}
      <section className="container" style={{ marginTop: '3.5rem' }}>
        <div
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #bae6fd',
            borderRadius: 'var(--radius-lg)',
            padding: '1.75rem',
            boxShadow: '0 4px 12px rgba(2, 132, 199, 0.08)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.25rem',
              borderBottom: '1px solid var(--border-color)',
              paddingBottom: '1rem',
            }}
          >
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'var(--primary)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                }}
              >
                <AlertTriangle size={16} /> Interactive Demo Showcase
              </div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--secondary)', marginTop: '0.2rem' }}>
                Audited Citizen Discrepancy Reports
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Real demo complaints filed by citizens with photographic evidence, investigation logs, and official actions taken:
              </p>
            </div>
            <Link to="/track-complaint" className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
              Open Complaint Tracker &rarr;
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {dummyComplaints.slice(0, 3).map((report) => (
              <div
                key={report._id}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.9rem' }}>
                      {report.trackingId}
                    </span>
                    <Badge status={report.status} />
                  </div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                    {report.subject}
                  </h4>
                  <div style={{ fontSize: '0.775rem', color: '#b91c1c', fontWeight: 600, marginBottom: '0.5rem' }}>
                    ⚠️ {report.category}
                  </div>
                  <p style={{ fontSize: '0.825rem', color: '#475569', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                    {report.description.substring(0, 110)}...
                  </p>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={13} /> {report.locationGeo?.district} • {report.project?.title?.substring(0, 28)}...
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>
                    {report.statusHistory.length} Audit Events Logged
                  </span>
                  <Link
                    to={`/track-complaint?id=${report.trackingId}`}
                    style={{
                      fontSize: '0.825rem',
                      fontWeight: 700,
                      color: 'var(--primary)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                    }}
                  >
                    Track Status &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects Preview */}
      <section className="container" style={{ marginTop: '3.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary)' }}>
              Public Development Works &amp; Sanction Records
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Real-time project data verified against state treasury allocations
            </p>
          </div>
          <Link to="/projects" className="btn btn-secondary">
            View All Projects ({dummyProjects.length})
          </Link>
        </div>

        <div className="grid-cols-2">
          {featuredProjects.map((p) => (
            <div key={p._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <Badge status={p.status} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>{p.projectCode}</span>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--secondary)' }}>
                  <Link to={`/projects/${p._id}`} style={{ color: 'inherit' }}>
                    {p.title}
                  </Link>
                </h3>

                <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.5 }}>
                  {p.description?.substring(0, 130)}...
                </p>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                    <span>Milestone Completion: {p.overallProgress}%</span>
                    <span>Sanction: ₹{(p.sanctionedBudget / 10000000).toFixed(2)} Cr</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${p.overallProgress}%` }}></div>
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                    fontSize: '0.8rem',
                    color: '#64748b',
                    marginBottom: '0.75rem',
                  }}
                >
                  <div>
                    <strong>Contractor:</strong> {p.contractor?.company?.substring(0, 24)}...
                  </div>
                  <div>
                    <strong>Spent:</strong> ₹{(p.spentBudget / 10000000).toFixed(2)} Cr
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.75rem',
                  fontSize: '0.85rem',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>📍 {p.location?.district || 'State Level'}</span>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/projects/${p._id}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                    Audit &amp; Photos
                  </Link>
                  <Link to={`/file-complaint?projectId=${p._id}`} className="btn btn-danger" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                    Report Discrepancy
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Guide */}
      <section className="container" style={{ marginTop: '3.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--secondary)' }}>
            Empowering Citizens with Open Data &amp; Confidential Governance
          </h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Civic transparency protocol ensuring projects are completed on schedule, within budget, and to engineering standards.
          </p>
        </div>

        <div className="grid-cols-3">
          <div className="card">
            <div
              style={{
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Eye size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>1. Inspect Open Records</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Access digitally signed sanction orders, contractor credentials, bill of quantities (BOQ), and installment release logs.
            </p>
          </div>

          <div className="card">
            <div
              style={{
                backgroundColor: '#fef3c7',
                color: '#d97706',
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <Camera size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>2. Report with Evidence</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Upload geo-tagged on-site photos of substandard asphalt, dry water taps, or stalled construction directly to Cloudinary.
            </p>
          </div>

          <div className="card">
            <div
              style={{
                backgroundColor: '#ecfdf5',
                color: '#059669',
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <ShieldCheck size={22} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>3. Confidential Resolution</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Choose full anonymity to avoid contractor pressure. Follow officer inquiry findings, penalties levied, and structural repairs.
            </p>
          </div>
        </div>
      </section>

      {/* Anti-Corruption & Citizen Vigilance Banner */}
      <section
        style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          borderRadius: '16px',
          padding: '3rem 2rem',
          marginTop: '4rem',
          marginBottom: '2rem',
          maxWidth: '1200px',
          marginLeft: 'auto',
          marginRight: 'auto',
          textAlign: 'center',
          boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
        }}
      >
        <div style={{ maxWidth: '750px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem', color: '#ffffff' }}>
            Hold Public Infrastructure Accountable
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            Join thousands of active citizens tracking public works in Belagavi, Karnataka, and across India. 
            All reports can be submitted anonymously with encrypted audit records.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {['official', 'admin', 'auditor'].includes(user?.role) ? (
              <>
                <Link
                  to="/admin"
                  className="btn"
                  style={{
                    padding: '0.85rem 1.8rem',
                    fontSize: '1rem',
                    fontWeight: 800,
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                  }}
                >
                  <Building2 size={18} /> Open Officer Dashboard
                </Link>
                <Link
                  to="/admin?tab=complaints"
                  className="btn btn-primary"
                  style={{
                    padding: '0.85rem 1.8rem',
                    fontSize: '1rem',
                    fontWeight: 700,
                    backgroundColor: '#0284c7',
                    borderColor: '#0284c7',
                  }}
                >
                  Review Received Complaints &rarr;
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/citizen-dashboard"
                  className="btn"
                  style={{
                    padding: '0.85rem 1.8rem',
                    fontSize: '1rem',
                    fontWeight: 800,
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                  }}
                >
                  <Vote size={18} /> Open Voting Citizen Audit Portal
                </Link>
                <Link
                  to="/file-complaint"
                  className="btn btn-primary"
                  style={{
                    padding: '0.85rem 1.8rem',
                    fontSize: '1rem',
                    fontWeight: 700,
                    backgroundColor: '#0284c7',
                    borderColor: '#0284c7',
                  }}
                >
                  File Complaint Now
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
