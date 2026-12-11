import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  PhoneCall,
  Vote,
  LogIn,
  LogOut,
  User,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import GovUtilityHeader from './GovUtilityHeader';
import GovPortalHeader from './GovPortalHeader';
import GovMarquee from './GovMarquee';

const Navbar = ({ onToggleSidebar, isSidebarOpen }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const isCitizen = user?.role === 'citizen';
  const isOfficer = ['official', 'admin', 'auditor'].includes(user?.role);

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      {/* 1. Official Utility & Accessibility Header */}
      <GovUtilityHeader />

      {/* 2. Official Portal Identity Header */}
      <GovPortalHeader />

      {/* 3. Circular Marquee */}
      <GovMarquee />

      {/* 4. Sleek Portal Strip (Eliminates horizontal scrollbar; primary navigation is on the left sidebar) */}
      <nav
        style={{
          backgroundColor: '#0f294a',
          color: '#ffffff',
          borderBottom: '3px solid #ff9933', // Saffron bottom accent band
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '46px',
            gap: '1rem',
          }}
        >
          {/* Left: Mobile Sidebar Toggle + Government Portal Label */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={onToggleSidebar}
              className="gov-mobile-nav-toggle"
              aria-label="Toggle Portal Menu"
              style={{
                backgroundColor: '#f59e0b',
                color: '#0f172a',
                border: 'none',
                borderRadius: '6px',
                padding: '0.35rem 0.65rem',
                fontSize: '0.82rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'none',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              {isSidebarOpen ? <X size={16} /> : <Menu size={16} />}
              <span>{t('menu')}</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem' }}>
              <span style={{ fontWeight: 800, color: '#f59e0b' }}>
                ಕರ್ನಾಟಕ ಸರ್ಕಾರ
              </span>
              <span style={{ color: '#64748b' }}>|</span>
              <span style={{ color: '#e2e8f0', fontWeight: 600 }}>
                {language === 'kn'
                  ? 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ • ನಾಗರಿಕ ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನೆ ಮತ್ತು ಕಾಮಗಾರಿ ಪರಿಶೀಲನೆ'
                  : 'Government of Karnataka • Citizen Social Audit & Works Verification'}
              </span>
            </div>
          </div>

          {/* Right: Quick Access & Authentication State */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', whiteSpace: 'nowrap' }}>
            {/* Toll-Free 1213 Badge */}
            <div
              style={{
                fontSize: '0.76rem',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                padding: '0.25rem 0.65rem',
                borderRadius: '4px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#bae6fd',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <PhoneCall size={12} color="#34d399" />
              <span>{t('helplineLabel')}: <strong style={{ color: '#ffffff' }}>1213</strong> ({t('tollFree')})</span>
            </div>

            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: '#ffffff',
                    fontWeight: 700,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                  }}
                >
                  {isCitizen ? <Vote size={13} color="#f59e0b" /> : <User size={13} color="#38bdf8" />}
                  <span>{user.name?.replace(/\s*\([^)]*\)/g, '').trim() || user.name || 'User'}</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title={t('navLogout')}
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    color: '#fca5a5',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: '4px',
                    padding: '0.25rem 0.55rem',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  <LogOut size={12} />
                  <span>{t('navLogout')}</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#0f172a',
                  padding: '0.3rem 0.8rem',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  boxShadow: '0 2px 6px rgba(245, 158, 11, 0.3)',
                }}
              >
                <LogIn size={13} />
                <span>{t('portalLoginBtn')}</span>
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
