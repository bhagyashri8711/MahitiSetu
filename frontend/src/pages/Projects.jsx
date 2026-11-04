import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Filter, MapPin, IndianRupee, Calendar } from 'lucide-react';
import { projectService } from '../services/projectService';
import Badge from '../components/common/Badge';

const Projects = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const districts = ['Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded'];
  const statuses = ['All', 'Approved', 'In Progress', 'Delayed', 'Completed', 'Proposed'];

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (district) params.district = district;
      if (status && status !== 'All') params.status = status;

      const res = await projectService.getAll(params);
      if (res.data) {
        setProjects(res.data);
      }
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [searchParams]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (district) params.district = district;
    if (status && status !== 'All') params.status = status;
    setSearchParams(params);
  };

  return (
    <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--secondary)' }}>Government Public Works Directory</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Transparent public records of sanctioned infrastructure, utilities, education, and health development projects.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <form onSubmit={handleFilterSubmit} className="card" style={{ marginBottom: '2.5rem', padding: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Search Keyword</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Ring Road, Water Plant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label">District</label>
            <select className="form-control" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Execution Status</label>
            <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Filter size={16} /> Filter Results
            </button>
          </div>
        </div>
      </form>

      {/* Project Listings */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          Loading public records...
        </div>
      ) : projects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem' }}>
          <h3>No public projects matched your filter criteria</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Try clearing filters or search by another keyword.</p>
        </div>
      ) : (
        <div className="grid-cols-2">
          {projects.map((project) => (
            <div key={project._id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <Badge status={project.status} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {project.projectCode}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  <Link to={`/projects/${project._id}`} style={{ color: 'var(--secondary)' }}>
                    {project.title}
                  </Link>
                </h3>

                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  {project.description?.substring(0, 140)}...
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569' }}>
                    <MapPin size={15} color="var(--primary)" />
                    <span>{project.location?.district || 'Statewide'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569' }}>
                    <IndianRupee size={15} color="#10b981" />
                    <span>₹{(project.sanctionedBudget / 100000).toFixed(2)} Lakhs</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569' }}>
                    <Calendar size={15} color="#f59e0b" />
                    <span>Target: {new Date(project.expectedCompletionDate).toLocaleDateString()}</span>
                  </div>
                  <div style={{ color: '#475569', fontWeight: 600 }}>
                    Spent: ₹{(project.spentBudget / 100000).toFixed(2)} L
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                    <span>Milestone Progress</span>
                    <span>{project.overallProgress}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${project.overallProgress}%` }}></div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.85rem' }}>
                <Link to={`/projects/${project._id}`} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                  View Full Audit & Tenders
                </Link>
                <Link to={`/file-complaint?projectId=${project._id}`} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                  Report Issue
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

