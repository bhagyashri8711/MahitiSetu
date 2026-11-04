import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Search, AlertCircle, BarChart3, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 50 }}>
      {/* Official Top Gov Banner */}
      <div style={{ backgroundColor: '#0f172a', color: '#cbd5e1', fontSize: '0.75rem', padding: '0.25rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>🏛️ Government Public Transparency & Accountability Portal</span>
          <span>Digital India Initiative | Right to Information (RTI) Aligned</span>
        </div>
      </div>

      <nav className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '70px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.5rem', borderRadius: 'var(--radius-md)', display: 'flex' }}>
            <ShieldCheck size={28} color="var(--primary)" />
          </div>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--secondary)', letterSpacing: '-0.5px' }}>
              Mahiti<span style={{ color: 'var(--primary)' }}>Setu</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              PUBLIC FUND & PROJECT TRANSPARENCY
            </div>
          </div>
        </Link>

        {/* Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Link to="/projects" style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Search size={16} /> Explore Projects
          </Link>
          <Link to="/transparency" style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BarChart3 size={16} /> Financial Audits
          </Link>
          <Link to="/track-complaint" style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>
            Track Grievance
          </Link>
          <Link to="/file-complaint" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            <AlertCircle size={16} /> Report Discrepancy
          </Link>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem' }}>
              <Link to="/admin" className="btn btn-secondary" style={{ padding: '0.5rem 0.85rem', fontSize: '0.85rem' }}>
                <User size={15} /> Dashboard ({user.role})
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }} title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', marginLeft: '0.5rem' }}>
              <LogIn size={16} /> Officer / Citizen Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;

