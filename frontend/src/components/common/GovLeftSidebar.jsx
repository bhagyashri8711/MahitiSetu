import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Vote,
  Search,
  Building2,
  BarChart3,
  AlertCircle,
  FileText,
  LogOut,
  User,
  PhoneCall,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

const GovLeftSidebar = ({ isOpen, onClose }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  const isCitizen = user?.role === 'citizen';
  const isOfficer = ['official', 'admin', 'auditor'].includes(user?.role);

  const isActive = (path) => {
    const [base, query] = path.split('?');
    if (query) {
      return location.pathname === base && location.search.includes(query);
    }
    return location.pathname === base && !location.search;
  };

  const navItems = isOfficer
    ? [
        {
          to: '/admin',
          label: t('officerDashboard'),
          icon: Building2,
          highlight: true,
          badge: t('officialBadge'),
        },
        {
          to: '/admin?tab=complaints',
          label: t('navReceivedComplaints'),
          icon: AlertCircle,
          alertColor: '#f59e0b',
        },
      ]
    : [
        {
          to: '/citizen-dashboard',
          label: t('myCitizenAudit'),
          icon: Vote,
          highlight: true,
          badge: t('voterBadge'),
        },
        {
          to: '/home',
          label: t('navHome'),
          icon: Home,
        },
        {
          to: '/projects',
          label: t('navProjects'),
          icon: Search,
        },
        {
          to: '/departments',
          label: t('navDepartments'),
          icon: Building2,
        },
        {
          to: '/transparency',
          label: t('navAudits'),
          icon: BarChart3,
        },
        {
          to: '/file-complaint',
          label: t('navFileComplaint'),
          icon: AlertCircle,
          alertColor: '#ef4444',
        },
        {
          to: '/track-complaint',
          label: t('navTrackComplaint'),
          icon: FileText,
        },
      ];

  const cleanUserName = user?.name?.replace(/\s*\([^)]*\)/g, '').trim() || user?.name || 'User';

  return (
    <aside
      className={`gov-left-sidebar ${isOpen ? 'open' : ''}`}
      style={{
        width: '270px',
        backgroundColor: '#0f294a',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        borderRight: '3px solid #ff9933',
        minHeight: 'calc(100vh - 170px)',
        boxShadow: '4px 0 16px rgba(0,0,0,0.08)',
        zIndex: 90,
      }}
    >
      <div>
        {/* Sidebar Header Title */}
        <div
          style={{
            backgroundColor: '#0a1d35',
            padding: '1rem 1.15rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: '#f59e0b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {t('portalNavigation')}
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 900, color: '#ffffff' }}>
              {t('mainMenu')}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="gov-sidebar-close-btn"
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                padding: '0.2rem',
                display: 'none',
              }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation Menu List */}
        <nav style={{ padding: '0.75rem 0.65rem' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', padding: '0.35rem 0.65rem 0.5rem', letterSpacing: '0.05em' }}>
            {t('govServices')}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            {navItems.map((item) => {
              const IconComp = item.icon;
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '0.86rem',
                    fontWeight: active || item.highlight ? 800 : 600,
                    transition: 'all 0.15s ease',
                    backgroundColor: active
                      ? '#0284c7'
                      : item.highlight
                      ? '#f59e0b'
                      : 'transparent',
                    color: active ? '#ffffff' : item.highlight ? '#0f172a' : '#f1f5f9',
                    borderLeft: active ? '4px solid #ffffff' : 'none',
                    boxShadow: item.highlight && !active ? '0 2px 8px rgba(245, 158, 11, 0.3)' : 'none',
                  }}
                  className="gov-sidebar-link"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <IconComp size={17} color={item.alertColor || (item.highlight && !active ? '#0f172a' : active ? '#ffffff' : '#38bdf8')} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && !active && (
                    <span
                      style={{
                        backgroundColor: '#0f172a',
                        color: '#f59e0b',
                        fontSize: '0.65rem',
                        fontWeight: 900,
                        padding: '0.1rem 0.35rem',
                        borderRadius: '4px',
                      }}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Identity & Session Section (Shown ONLY when user is signed in) */}
        {isAuthenticated && (
          <div style={{ padding: '0.75rem 0.65rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div
              style={{
                backgroundColor: '#0a1d35',
                borderRadius: '8px',
                padding: '0.75rem',
                border: '1px solid rgba(255, 255, 255, 0.12)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: isCitizen ? '#f59e0b' : '#0284c7',
                    color: isCitizen ? '#0f172a' : '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {isCitizen ? <Vote size={17} /> : <User size={17} />}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#ffffff', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {cleanUserName}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: isCitizen ? '#f59e0b' : '#38bdf8', fontWeight: 700 }}>
                    {isCitizen ? t('votingCitizen') : t('authorizedOfficer')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.4rem', marginTop: '0.65rem' }}>
                <Link
                  to={isCitizen ? '/citizen-dashboard' : '/admin'}
                  onClick={onClose}
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    padding: '0.35rem 0.65rem',
                    borderRadius: '6px',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    textAlign: 'center',
                    textDecoration: 'none',
                  }}
                >
                  {t('myDashboard')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    if (onClose) onClose();
                  }}
                  title={t('navLogout')}
                  style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.25)',
                    color: '#fca5a5',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: '6px',
                    padding: '0.35rem 0.55rem',
                    cursor: 'pointer',
                  }}
                >
                  <LogOut size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Footer: Helpline 1213 & Social Audit Notice */}
      <div
        style={{
          padding: '1rem 0.85rem',
          backgroundColor: '#0a1d35',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              backgroundColor: '#ecfdf5',
              color: '#059669',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PhoneCall size={14} />
          </div>
          <div>
            <div style={{ fontSize: '0.66rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              {t('auditHelpline')}
            </div>
            <div style={{ fontSize: '0.95rem', fontWeight: 900, color: '#38bdf8' }}>
              1213 <span style={{ fontSize: '0.68rem', color: '#34d399' }}>({t('tollFree')})</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.7rem', color: '#94a3b8', lineHeight: 1.4 }}>
          {t('sidebarFooterNotice')}
        </div>
      </div>
    </aside>
  );
};

export default GovLeftSidebar;
