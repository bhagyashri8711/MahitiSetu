import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Search,
  Filter,
  IndianRupee,
  FileCheck,
  HardHat,
  HeartPulse,
  Users,
  GraduationCap,
  Droplets,
  Trees,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { departmentService } from '../services/departmentService';
import { dummyDepartments, dummyProjects } from '../data/dummyData';
import Badge from '../components/common/Badge';

// Helper icon mapper
const getDeptIcon = (iconName, size = 24) => {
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
    case 'TreePine':
    case 'Trees':
      return <Trees size={size} />;
    default:
      return <Building2 size={size} />;
  }
};

const CATEGORIES = [
  { key: 'All', label: 'All Departments', icon: null },
  { key: 'Healthcare', label: 'Healthcare', icon: HeartPulse },
  { key: 'Family Welfare', label: 'Family Welfare', icon: Users },
  { key: 'Education', label: 'Education', icon: GraduationCap },
  { key: 'Infrastructure & PWD', label: 'Infrastructure & PWD', icon: HardHat },
  { key: 'Water Resources', label: 'Water Resources', icon: Droplets },
  { key: 'Rural Development', label: 'Rural Development', icon: Trees },
  { key: 'Agriculture', label: 'Agriculture', icon: Sparkles },
];

const Departments = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [departments, setDepartments] = useState(dummyDepartments);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [loading, setLoading] = useState(false);

  const fetchDepartments = async (searchVal, categoryVal) => {
    setLoading(true);
    try {
      const res = await departmentService.getAll({
        search: searchVal || undefined,
        category: categoryVal && categoryVal !== 'All' ? categoryVal : undefined,
      });
      if (res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      // Fallback local filter
      let filtered = [...dummyDepartments];
      if (searchVal) {
        const s = searchVal.toLowerCase();
        filtered = filtered.filter(
          (d) =>
            d.name.toLowerCase().includes(s) ||
            d.code.toLowerCase().includes(s) ||
            d.ministry.toLowerCase().includes(s) ||
            (d.category && d.category.toLowerCase().includes(s))
        );
      }
      if (categoryVal && categoryVal !== 'All') {
        filtered = filtered.filter(
          (d) => d.category && d.category.toLowerCase() === categoryVal.toLowerCase()
        );
      }
      setDepartments(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qSearch = searchParams.get('search') || '';
    const qCat = searchParams.get('category') || 'All';
    setSearch(qSearch);
    setSelectedCategory(qCat);
    fetchDepartments(qSearch, qCat);
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (selectedCategory !== 'All' && !search.trim()) params.category = selectedCategory;
    setSearchParams(params);
  };

  const handleCategoryClick = (catKey) => {
    setSelectedCategory(catKey);
    // Clear text search when clicking a sector pill so previous search doesn't hide matching departments
    setSearch('');
    const params = {};
    if (catKey !== 'All') params.category = catKey;
    setSearchParams(params);
  };

  // Aggregated totals computed strictly from loaded department records
  const totalBudgetSum = departments.reduce((acc, d) => acc + (d.annualBudget || 0), 0);
  const totalSpentSum = departments.reduce((acc, d) => acc + (d.budgetSpent || 0), 0);
  const totalProjectsSum = departments.reduce((acc, d) => acc + Number(d.activeProjectsCount ?? 0), 0);
  const totalComplaintsSum = departments.reduce((acc, d) => acc + Number(d.totalComplaintsCount ?? 0), 0);
  const totalResolvedSum = departments.reduce((acc, d) => acc + Number(d.resolvedComplaintsCount ?? 0), 0);
  const resolutionRateLabel =
    totalComplaintsSum > 0
      ? `${Math.round((totalResolvedSum / totalComplaintsSum) * 100)}% Resolved`
      : 'No Complaints';

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Header Section */}
      <div style={{ marginBottom: '2rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: '#e0f2fe',
            color: '#0369a1',
            padding: '0.3rem 0.8rem',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.775rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: '0.75rem',
          }}
        >
          <Building2 size={15} /> Ministerial Classification &amp; Accountability Registry
        </div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--secondary)', lineHeight: 1.2 }}>
          Government Line Departments Directory
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '780px', marginTop: '0.5rem' }}>
          Classify and inspect public expenditure budgets, active development works, complaint redressal rates, and divisional nodal officers by department.
        </p>
      </div>

      {/* Aggregate Overview Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          padding: '1.75rem 2rem',
          borderRadius: '16px',
          marginBottom: '2.5rem',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.775rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
              Audited Line Departments
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8', marginTop: '0.2rem' }}>
              {departments.length} Key Ministries
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Classified across Karnataka &amp; National boards</div>
          </div>

          <div>
            <div style={{ fontSize: '0.775rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
              Total Sanctioned Outlay
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginTop: '0.2rem' }}>
              ₹ {(totalBudgetSum / 10000000).toFixed(1)} Cr
            </div>
            <div style={{ fontSize: '0.8rem', color: '#10b981' }}>
              Disbursed: ₹ {(totalSpentSum / 10000000).toFixed(1)} Cr ({((totalSpentSum / totalBudgetSum) * 100 || 0).toFixed(1)}%)
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.775rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
              Active Development Works
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b', marginTop: '0.2rem' }}>
              {totalProjectsSum} Works
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>Exact count in live public registry</div>
          </div>

          <div>
            <div style={{ fontSize: '0.775rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>
              Citizen Discrepancy Audits
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399', marginTop: '0.2rem' }}>
              {resolutionRateLabel}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
              {totalResolvedSum} of {totalComplaintsSum} complaint(s) actioned
            </div>
          </div>
        </div>
      </div>

      {/* Search and Classification Filter Bar */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 4px 14px rgba(0,0,0,0.05)' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
            <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by department name (Healthcare, Education, PWD, Family Welfare), code or ministry..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2.75rem', fontSize: '0.925rem' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.5rem', whiteSpace: 'nowrap' }}>
            <Filter size={16} /> Search Departments
          </button>
        </form>

        {/* Category Classification Pills */}
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
            Classify by Functional Sector:
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => {
              const IconComp = cat.icon;
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryClick(cat.key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '8px',
                    fontSize: '0.825rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: isActive ? '1.5px solid var(--primary)' : '1px solid var(--border-color)',
                    background: isActive ? '#e0f2fe' : '#ffffff',
                    color: isActive ? '#0284c7' : '#334155',
                  }}
                >
                  {IconComp && <IconComp size={15} color={isActive ? '#0284c7' : '#64748b'} />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Departments Grid */}
      {departments.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <Building2 size={42} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)' }}>No Departments Match Your Query</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Try searching for "Healthcare", "Education", "PWD", or "Family Welfare".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setSearchParams({});
            }}
            className="btn btn-secondary"
            style={{ marginTop: '1rem' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {departments.map((dept) => {
            const utilization = dept.annualBudget > 0 ? ((dept.budgetSpent / dept.annualBudget) * 100).toFixed(1) : 0;
            const cardColor = dept.color || '#0284c7';

            return (
              <div
                key={dept._id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderTop: `4px solid ${cardColor}`,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  borderRadius: '14px',
                  padding: '1.5rem',
                }}
              >
                <div>
                  {/* Department Badge & Category */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div
                        style={{
                          backgroundColor: `${cardColor}15`,
                          color: cardColor,
                          width: '44px',
                          height: '44px',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {getDeptIcon(dept.iconName, 22)}
                      </div>
                      <div>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            fontWeight: 800,
                            color: cardColor,
                            letterSpacing: '0.5px',
                            background: `${cardColor}10`,
                            padding: '0.15rem 0.5rem',
                            borderRadius: '4px',
                          }}
                        >
                          {dept.code}
                        </span>
                        <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, marginTop: '0.2rem' }}>
                          {dept.category || 'Line Department'}
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700, background: '#ecfdf5', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                      ✓ Audited
                    </span>
                  </div>

                  {/* Title & Ministry */}
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--secondary)', lineHeight: 1.3, marginBottom: '0.35rem' }}>
                    {dept.name}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600, marginBottom: '0.75rem' }}>
                    🏛️ {dept.ministry}
                  </div>

                  <p style={{ fontSize: '0.865rem', color: '#475569', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                    {dept.description}
                  </p>

                  {/* Financial Bar */}
                  <div style={{ background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.775rem', fontWeight: 700, color: '#64748b', marginBottom: '0.4rem' }}>
                      <span>ANNUAL OUTLAY: ₹{(dept.annualBudget / 10000000).toFixed(1)} Cr</span>
                      <span style={{ color: cardColor }}>{utilization}% SPENT</span>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '7px' }}>
                      <div className="progress-bar-fill" style={{ width: `${utilization}%`, background: cardColor }}></div>
                    </div>
                    <div style={{ fontSize: '0.725rem', color: '#64748b', marginTop: '0.35rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Disbursed: ₹{(dept.budgetSpent / 10000000).toFixed(1)} Cr</span>
                      <span>Balance: ₹{((dept.annualBudget - dept.budgetSpent) / 10000000).toFixed(1)} Cr</span>
                    </div>
                  </div>

                  {/* Department Stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    <div style={{ background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.65rem 0.75rem' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE WORKS</div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--secondary)' }}>
                        {Number(dept.activeProjectsCount ?? 0)} {Number(dept.activeProjectsCount ?? 0) === 1 ? 'Project' : 'Projects'}
                      </div>
                    </div>

                    <div style={{ background: '#ffffff', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.65rem 0.75rem' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>COMPLAINT ACTION</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: Number(dept.resolvedComplaintsCount ?? 0) > 0 ? '#10b981' : '#64748b' }}>
                        {Number(dept.totalComplaintsCount ?? 0) > 0
                          ? `${Number(dept.resolvedComplaintsCount ?? 0)}/${Number(dept.totalComplaintsCount ?? 0)} Actioned`
                          : '0 Complaints'}
                      </div>
                    </div>
                  </div>

                  {/* Head / Nodal Officer Block */}
                  {dept.headOfficer && (
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.85rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#334155' }}>
                      <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.2rem' }}>
                        {dept.headOfficer.name}
                      </div>
                      <div style={{ color: '#64748b', fontSize: '0.75rem' }}>
                        {dept.headOfficer.designation}
                      </div>
                      {dept.headOfficer.office && (
                        <div style={{ color: '#64748b', fontSize: '0.72rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <MapPin size={12} color="#0284c7" /> {dept.headOfficer.office}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.5rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
                  <Link
                    to={`/projects?department=${dept.code}`}
                    className="btn btn-primary"
                    style={{ fontSize: '0.825rem', padding: '0.55rem 0.85rem', justifyContent: 'center' }}
                  >
                    Explore Projects ({Number(dept.activeProjectsCount ?? 0)}) &rarr;
                  </Link>

                  <Link
                    to={`/file-complaint?departmentId=${dept._id}`}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.825rem', padding: '0.55rem 0.75rem' }}
                    title="Report Discrepancy under this Department"
                  >
                    <AlertTriangle size={15} color="#ef4444" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Departments;

