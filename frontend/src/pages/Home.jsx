import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, IndianRupee, HardHat, FileSpreadsheet, AlertTriangle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import { projectService } from '../services/projectService';
import { fundService } from '../services/fundService';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    totalBudget: '₹ 1,420 Cr',
    spentBudget: '₹ 895 Cr',
    totalProjects: '450+',
    resolutionRate: '92.4%',
  });
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Load high level stats and initial projects
    fundService.getTransparencyStats()
      .then((res) => {
        if (res.data) {
          const f = res.data.financials;
          setStats({
            totalBudget: `₹ ${(f.totalSanctionedBudget / 10000000).toFixed(1)} Cr`,
            spentBudget: `₹ ${(f.totalSpentBudget / 10000000).toFixed(1)} Cr`,
            totalProjects: f.totalProjects || '120+',
            resolutionRate: res.data.complaints?.resolutionRate || '94%',
          });
        }
      })
      .catch(() => {
        // Fallback demo values if server is running offline
      });

    projectService.getAll({ limit: 4 })
      .then((res) => {
        if (res.data) setFeaturedProjects(res.data);
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/projects?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#ffffff', padding: '4.5rem 0 3.5rem' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '880px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '0.35rem 1rem', borderRadius: 'var(--radius-full)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.25rem' }}>
            <ShieldCheck size={16} /> Digital Governance & Public Accountability Portal
          </div>
          <h1 style={{ fontSize: '2.75rem', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em', marginBottom: '1.25rem' }}>
            Track Every Rupee Allocated to Public Development Projects
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '2.5rem' }}>
            MahitiSetu bridges citizens and government departments. Access project budgets, sanction orders, track milestone progress, and report discrepancies with photo evidence.
          </p>

          {/* Quick Search Bar */}
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', maxWidth: '650px', margin: '0 auto', background: '#ffffff', padding: '0.4rem', borderRadius: 'var(--radius-lg)', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', paddingLeft: '1rem', color: '#94a3b8' }}>
              <Search size={22} />
            </div>
            <input
              type="text"
              placeholder="Search by project name, road, bridge, school, or district..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '1rem', padding: '0.6rem 0.5rem', color: '#0f172a' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}>
              Search Work
            </button>
          </form>
        </div>
      </section>

      {/* Transparency Stats Grid */}
      <section className="container" style={{ marginTop: '-2rem' }}>
        <div className="grid-cols-4">
          <StatCard icon={IndianRupee} label="Sanctioned Budget" value={stats.totalBudget} subtext="Across all public works" color="#0284c7" />
          <StatCard icon={FileSpreadsheet} label="Funds Disbursed" value={stats.spentBudget} subtext="Tracked expenditure" color="#10b981" />
          <StatCard icon={HardHat} label="Active Projects" value={stats.totalProjects} subtext="Monitored in real-time" color="#f59e0b" />
          <StatCard icon={CheckCircle2} label="Grievance Redressal" value={stats.resolutionRate} subtext="Discrepancies resolved" color="#8b5cf6" />
        </div>
      </section>

      {/* Action Cards */}
      <section className="container" style={{ marginTop: '3.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--secondary)' }}>Empowering Citizens with Transparency</h2>
          <p style={{ color: 'var(--text-muted)' }}>Three simple steps to inspect, verify, and report local development works.</p>
        </div>

        <div className="grid-cols-3">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Search size={24} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>1. Inspect Projects</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                View complete sanction letters, approved budgets, tender contractors, and expected completion deadlines for roads, hospitals, and schools.
              </p>
            </div>
            <Link to="/projects" style={{ marginTop: '1.25rem', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              Browse Projects <ArrowRight size={16} />
            </Link>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ backgroundColor: '#fef3c7', color: '#d97706', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>2. Report Discrepancies</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Spotted substandard materials, ghost construction, or abandoned works? Upload geo-tagged photos and documents directly to Cloudinary.
              </p>
            </div>
            <Link to="/file-complaint" style={{ marginTop: '1.25rem', color: '#d97706', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              File a Complaint <ArrowRight size={16} />
            </Link>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ backgroundColor: '#ecfdf5', color: '#059669', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <CheckCircle2 size={24} />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>3. Public Accountability</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Each complaint gets a unique Tracking ID. Follow officer site inspections, disciplinary actions, and rectifications publicly.
              </p>
            </div>
            <Link to="/track-complaint" style={{ marginTop: '1.25rem', color: '#059669', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              Track Status <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Projects Preview */}
      <section className="container" style={{ marginTop: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Recently Sanctioned Public Works</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Real-time updates directly from department records</p>
          </div>
          <Link to="/projects" className="btn btn-secondary">
            View All Projects
          </Link>
        </div>

        {featuredProjects.length > 0 ? (
          <div className="grid-cols-2">
            {featuredProjects.map((p) => (
              <div key={p._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <Badge status={p.status} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{p.projectCode}</span>
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>{p.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  {p.description?.substring(0, 110)}...
                </p>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem' }}>
                    <span>Progress: {p.overallProgress}%</span>
                    <span>Sanction: ₹{(p.sanctionedBudget / 100000).toFixed(2)} Lakhs</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${p.overallProgress}%` }}></div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>📍 {p.location?.district || 'State Level'}</span>
                  <Link to={`/projects/${p._id}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>
                    Details & Audit &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>Browse our comprehensive project directory to view live public works.</p>
            <Link to="/projects" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Explore Projects
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;

