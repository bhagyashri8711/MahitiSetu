import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, MapPin, IndianRupee, Calendar, Building2 } from 'lucide-react';
import { projectService } from '../services/projectService';
import { dummyProjects, STATE_DISTRICTS } from '../data/dummyData';
import Badge from '../components/common/Badge';

const Projects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState(dummyProjects);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || 'All');
  const [state, setState] = useState(searchParams.get('state') || 'Karnataka');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const states = Object.keys(STATE_DISTRICTS);
  const statuses = ['All', 'Approved', 'In Progress', 'Delayed', 'Completed', 'Proposed'];

  // Dynamically compute available districts based on selected state
  const getAvailableDistricts = () => {
    return STATE_DISTRICTS[state] || STATE_DISTRICTS.Karnataka || [];
  };

  const availableDistricts = getAvailableDistricts();

  // Handle state selection change: auto-clear incompatible district
  const handleStateChange = (newState) => {
    setState(newState);
    if (district) {
      const allowed = STATE_DISTRICTS[newState] || [];
      if (!allowed.includes(district)) {
        setDistrict('');
      }
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (department && department !== 'All') params.department = department;
      if (state) params.state = state;
      if (district) params.district = district;
      if (status && status !== 'All') params.status = status;

      const res = await projectService.getAll(params);
      if (res.data && res.data.length > 0) {
        setProjects(res.data);
      } else {
        // Fallback filter on local demo projects
        let filtered = [...dummyProjects];
        if (department && department !== 'All') {
          const dLower = department.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.department?._id === department ||
              p.department?.code?.toLowerCase() === dLower ||
              p.department?.name?.toLowerCase().includes(dLower) ||
              (p.department?.category && p.department.category.toLowerCase() === dLower)
          );
        }
        if (state) {
          filtered = filtered.filter((p) => p.location?.state?.toLowerCase() === state.toLowerCase());
        }
        if (district) {
          filtered = filtered.filter((p) => p.location?.district?.toLowerCase().includes(district.toLowerCase()));
        }
        if (status && status !== 'All') {
          filtered = filtered.filter((p) => p.status.toLowerCase() === status.toLowerCase());
        }
        if (search) {
          const s = search.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.title.toLowerCase().includes(s) ||
              p.projectCode.toLowerCase().includes(s) ||
              p.description.toLowerCase().includes(s) ||
              p.location?.district?.toLowerCase().includes(s) ||
              p.department?.name?.toLowerCase().includes(s)
          );
        }
        setProjects(filtered);
      }
    } catch (err) {
      // Fallback filter on demo projects
      let filtered = [...dummyProjects];
      if (department && department !== 'All') {
        const dLower = department.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.department?._id === department ||
            p.department?.code?.toLowerCase() === dLower ||
            p.department?.name?.toLowerCase().includes(dLower) ||
            (p.department?.category && p.department.category.toLowerCase() === dLower)
        );
      }
      if (state) {
        filtered = filtered.filter((p) => p.location?.state?.toLowerCase() === state.toLowerCase());
      }
      if (district) {
        filtered = filtered.filter((p) => p.location?.district?.toLowerCase().includes(district.toLowerCase()));
      }
      if (status && status !== 'All') {
        filtered = filtered.filter((p) => p.status.toLowerCase() === status.toLowerCase());
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.title.toLowerCase().includes(s) ||
            p.projectCode.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            p.location?.district?.toLowerCase().includes(s) ||
            p.department?.name?.toLowerCase().includes(s)
        );
      }
      setProjects(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setDepartment(searchParams.get('department') || 'All');
    setSearch(searchParams.get('search') || '');
    setState(searchParams.get('state') || 'Karnataka');
    setDistrict(searchParams.get('district') || '');
    setStatus(searchParams.get('status') || '');
    fetchProjects();
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (department && department !== 'All') params.department = department;
    if (state) params.state = state;
    if (district) params.district = district;
    if (status && status !== 'All') params.status = status;
    setSearchParams(params);
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.15rem', fontWeight: 800, color: 'var(--secondary)' }}>
          Public Development Works Registry
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Inspect sanctioned infrastructure, irrigation, road flyovers, and hospital facilities across Karnataka.
        </p>
      </div>

      {/* Filter and Search Bar with Select State and District */}
      <form
        onSubmit={handleFilterSubmit}
        className="card"
        style={{
          marginBottom: '2.5rem',
          padding: '1.5rem',
          boxShadow: '0 4px 14px rgba(0,0,0,0.05)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '1rem',
            alignItems: 'end',
          }}
        >
          {/* Keyword Search */}
          <div>
            <label className="form-label">Search Keyword</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Ring Road, Flyover, Canal, Hospital..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Select Department */}
          <div>
            <label className="form-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>
              Department
            </label>
            <select
              className="form-control"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={{ fontWeight: 600, borderColor: department !== 'All' ? 'var(--primary)' : 'var(--border-color)' }}
            >
              <option value="All">All Departments</option>
              <option value="KA-HLTH">🏥 Healthcare (KA-HLTH)</option>
              <option value="KA-FW">👶 Family Welfare (KA-FW)</option>
              <option value="KA-EDU">🎓 Education (KA-EDU)</option>
              <option value="KA-PWD">🏗️ PWD &amp; Highways (KA-PWD)</option>
              <option value="KA-WRD">💧 Water Resources (KA-WRD)</option>
              <option value="KA-RDPR">🌾 Rural Development (KA-RDPR)</option>
            </select>
          </div>

          {/* Select State */}
          <div>
            <label className="form-label" style={{ fontWeight: 700, color: 'var(--primary)' }}>
              Select State
            </label>
            <select
              className="form-control"
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
              style={{ fontWeight: 600, borderColor: state === 'Karnataka' ? 'var(--primary)' : 'var(--border-color)' }}
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* District Dropdown - Cascaded to Selected State */}
          <div>
            <label className="form-label">
              District ({state})
            </label>
            <select
              className="form-control"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            >
              <option value="">
                All Districts in Karnataka
              </option>
              {availableDistricts.map((d) => (
                <option key={d} value={d}>
                  {d === 'Belagavi' ? '📍 Belagavi (Belgaum)' : d}
                </option>
              ))}
            </select>
          </div>

          {/* Execution Status */}
          <div>
            <label className="form-label">Status</label>
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Button */}
          <div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem 1rem' }}>
              <Filter size={16} /> Filter Works
            </button>
          </div>
        </div>

        {/* Quick Shortcut Tags for Belagavi and Karnataka */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Quick Locations:</span>
          <button
            type="button"
            onClick={() => {
              setState('Karnataka');
              setDistrict('Belagavi');
              const next = { state: 'Karnataka', district: 'Belagavi' };
              if (department && department !== 'All') next.department = department;
              setSearchParams(next);
            }}
            style={{
              background: state === 'Karnataka' && district === 'Belagavi' ? '#0284c7' : '#e0f2fe',
              color: state === 'Karnataka' && district === 'Belagavi' ? '#ffffff' : '#0369a1',
              border: 'none',
              borderRadius: '6px',
              padding: '0.2rem 0.6rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            🏛️ Belagavi, Karnataka
          </button>
          <button
            type="button"
            onClick={() => {
              setState('Karnataka');
              setDistrict('');
              const next = { state: 'Karnataka' };
              if (department && department !== 'All') next.department = department;
              setSearchParams(next);
            }}
            style={{
              background: state === 'Karnataka' && !district ? '#0284c7' : '#e0f2fe',
              color: state === 'Karnataka' && !district ? '#ffffff' : '#0369a1',
              border: 'none',
              borderRadius: '6px',
              padding: '0.2rem 0.6rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Karnataka (All)
          </button>
          <button
            type="button"
            onClick={() => {
              setDepartment('All');
              setState('Karnataka');
              setDistrict('');
              setSearch('');
              setStatus('');
              setSearchParams({});
            }}
            style={{
              background: '#f8fafc',
              color: '#64748b',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              padding: '0.2rem 0.6rem',
              cursor: 'pointer',
            }}
          >
            Clear Filters
          </button>
        </div>

        {/* Quick Department Classifications */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', borderTop: '1px dashed #e2e8f0', paddingTop: '0.75rem' }}>
          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Filter by Department:</span>
          {[
            { label: 'All Depts', code: 'All', icon: '🏛️' },
            { label: 'Healthcare', code: 'KA-HLTH', icon: '🏥' },
            { label: 'Family Welfare', code: 'KA-FW', icon: '👶' },
            { label: 'Education', code: 'KA-EDU', icon: '🎓' },
            { label: 'PWD & Roads', code: 'KA-PWD', icon: '🏗️' },
            { label: 'Water Resources', code: 'KA-WRD', icon: '💧' },
            { label: 'Rural Development', code: 'KA-RDPR', icon: '🌾' },
          ].map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => {
                setDepartment(d.code);
                const nextParams = {};
                if (search) nextParams.search = search;
                if (d.code !== 'All') nextParams.department = d.code;
                if (state) nextParams.state = state;
                if (district) nextParams.district = district;
                if (status && status !== 'All') nextParams.status = status;
                setSearchParams(nextParams);
              }}
              style={{
                background: department === d.code ? '#0284c7' : '#f8fafc',
                color: department === d.code ? '#ffffff' : '#334155',
                border: department === d.code ? '1px solid #0284c7' : '1px solid #cbd5e1',
                borderRadius: '9999px',
                padding: '0.25rem 0.75rem',
                fontWeight: department === d.code ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{d.icon}</span>
              <span>{d.label}</span>
            </button>
          ))}
        </div>
      </form>

      {/* Project Listings */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          Loading government development projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No public projects matched your filter criteria</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Try selecting "Karnataka" or clearing district filters to explore live public works.
          </p>
          <button
            type="button"
            onClick={() => {
              setState('Karnataka');
              setDistrict('');
              setSearchParams({});
            }}
            className="btn btn-primary"
            style={{ marginTop: '1rem' }}
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="grid-cols-2">
          {projects.map((project) => (
            <div
              key={project._id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderLeft: project.location?.district === 'Belagavi' ? '4px solid #0284c7' : '1px solid var(--border-color)',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <Badge status={project.status} />
                    {project.location?.state && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          backgroundColor: '#f1f5f9',
                          color: '#334155',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                        }}
                      >
                        {project.location.state}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.775rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {project.projectCode}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.5rem', lineHeight: 1.35 }}>
                  <Link to={`/projects/${project._id}`} style={{ color: 'var(--secondary)' }}>
                    {project.title}
                  </Link>
                </h3>

                {project.photoUpdates && project.photoUpdates[0]?.imageUrl && (
                  <Link
                    to={`/projects/${project._id}`}
                    style={{
                      display: 'block',
                      height: '155px',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      marginBottom: '0.85rem',
                      border: '1px solid #cbd5e1',
                    }}
                  >
                    <img
                      src={project.photoUpdates[0].imageUrl}
                      alt={project.photoUpdates[0].caption || project.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </Link>
                )}

                <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1.25rem', lineHeight: 1.5 }}>
                  {project.description?.substring(0, 150)}...
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.6rem',
                    fontSize: '0.82rem',
                    marginBottom: '1.1rem',
                    backgroundColor: '#f8fafc',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#334155' }}>
                    <MapPin size={15} color="var(--primary)" />
                    <strong>
                      {project.location?.district}, {project.location?.state}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748b' }}>
                    <Building2 size={15} />
                    <span>{project.department?.code || 'PWD'} &bull; Photos: {project.photoUpdates?.length || 0}</span>
                  </div>
                  <div style={{ color: '#0f294a' }}>
                    Allocated: <strong>₹{(project.sanctionedBudget / 10000000).toFixed(2)} Cr</strong>
                  </div>
                  <div style={{ color: '#6d28d9' }}>
                    Tender: <strong>₹{((project.contractor?.awardedAmount || project.sanctionedBudget) / 10000000).toFixed(2)} Cr</strong>
                  </div>
                  <div style={{ color: '#047857' }}>
                    Spent: <strong>₹{(project.spentBudget / 10000000).toFixed(2)} Cr</strong>
                  </div>
                  <div style={{ color: '#b45309' }}>
                    Balance: <strong>₹{(Math.max(0, (project.sanctionedBudget || 0) - (project.spentBudget || 0)) / 10000000).toFixed(2)} Cr</strong>
                  </div>
                </div>

                {/* Progress Bar & Timeline */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.3rem', flexWrap: 'wrap', gap: '0.25rem' }}>
                    <span>Physical Progress: {project.overallProgress}%</span>
                    <span style={{ color: project.status === 'Delayed' ? '#dc2626' : '#64748b', fontWeight: 600 }}>
                      {project.status === 'Delayed' ? '⚠ Delayed • ' : ''}
                      Target: {project.expectedCompletionDate ? new Date(project.expectedCompletionDate).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${project.overallProgress}%`,
                        background: project.status === 'Delayed' ? '#dc2626' : 'var(--primary)',
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '0.85rem',
                }}
              >
                <Link to={`/projects/${project._id}`} className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.825rem' }}>
                  Inspect Audit &amp; Sanctions
                </Link>
                <Link
                  to={`/file-complaint?projectId=${project._id}`}
                  className="btn btn-danger"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.825rem' }}
                >
                  Report Discrepancy
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
