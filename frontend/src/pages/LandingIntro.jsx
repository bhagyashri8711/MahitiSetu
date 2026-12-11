import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Vote,
  Building2,
  Lock,
  ArrowRight,
  FileCheck2,
  Camera,
  Coins,
  Scale,
  Award,
  Globe2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const LandingIntro = () => {
  const { isAuthenticated, user } = useAuth();
  const { language, t } = useLanguage();

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '85vh' }}>
      {/* =========================================================================
          HERO BANNER: NATIONAL & STATE PORTAL (3 LANGUAGES: KANNADA, ENGLISH, HINDI)
      ========================================================================== */}
      <section
        style={{
          background: 'radial-gradient(circle at 50% 25%, #1e3a8a 0%, #0f172a 75%, #050b14 100%)',
          color: '#ffffff',
          padding: '4rem 1.5rem 5.5rem',
          textAlign: 'center',
          position: 'relative',
          borderBottom: '4px solid #ea580c',
        }}
      >
        <div style={{ maxWidth: '980px', margin: '0 auto' }}>
          {/* Central Ashoka Lion Capital Emblem SVG */}
          <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'center' }}>
            <svg
              width="68"
              height="82"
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

          {/* Official Domain */}
          <div style={{ marginBottom: '0.65rem' }}>
            <span
              style={{
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                padding: '0.25rem 0.85rem',
                borderRadius: '9999px',
                fontSize: '0.82rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
              }}
            >
              mahitsetu.karnataka.gov.in
            </span>
          </div>

          {/* 1. PROJECT NAME IN 3 LANGUAGES: KANNADA, ENGLISH, HINDI */}
          <div style={{ marginTop: '0.75rem', marginBottom: '0.5rem' }}>
            <h1
              style={{
                fontSize: 'clamp(2rem, 5vw, 3.2rem)',
                fontWeight: 900,
                lineHeight: 1.2,
                color: '#ffffff',
                textShadow: '0 2px 12px rgba(0,0,0,0.6)',
                margin: 0,
              }}
            >
              <span style={{ color: '#ffffff' }}>ಮಾಹಿತಿಸೇತು</span>{' '}
              <span style={{ color: '#38bdf8' }}>•</span>{' '}
              <span style={{ color: '#38bdf8' }}>MahitiSetu</span>{' '}
              <span style={{ color: '#f59e0b' }}>•</span>{' '}
              <span style={{ color: '#f59e0b' }}>माहितीसेतु</span>
            </h1>
          </div>

          {/* Subtitles in 3 Languages */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '1.75rem' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b' }}>
              ಕರ್ನಾಟಕ ಸಾರ್ವಜನಿಕ ನಿಧಿ ಮತ್ತು ಸಾಮಾಜಿಕ ಲೆಕ್ಕಪರಿಶೋಧನಾ ಪೋರ್ಟಲ್
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#e2e8f0' }}>
              Karnataka Public Fund &amp; Project Transparency Portal
            </div>
            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#cbd5e1' }}>
              सार्वजनिक विकास निधि, जियोटैग्ड साक्ष्य एवं नागरिक सामाजिक अंकेक्षण
            </div>
          </div>

          {/* Mission Tagline */}
          <p
            style={{
              fontSize: '1rem',
              color: '#94a3b8',
              lineHeight: 1.6,
              maxWidth: '780px',
              margin: '0 auto 2.5rem',
            }}
          >
            An official Government of Karnataka digital governance initiative connecting citizens and public authorities with 100% transparent development fund allocations, geotagged on-site evidence, and confidential social audits.
          </p>

          {/* =========================================================================
              CALL TO ACTION: PROCEED TO LOGIN (VOTER & AUTHORITY)
          ========================================================================== */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
            {isAuthenticated ? (
              <div
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid #10b981',
                  borderRadius: '12px',
                  padding: '1rem 2rem',
                  maxWidth: '520px',
                }}
              >
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#a7f3d0', marginBottom: '0.5rem' }}>
                  Signed in as {user.name} ({user.role === 'citizen' ? 'Voting Citizen' : 'Authority Officer'})
                </div>
                <Link
                  to={user.role === 'citizen' ? '/citizen-dashboard' : '/admin'}
                  style={{
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    padding: '0.75rem 1.75rem',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 900,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
                  }}
                >
                  <span>Open Your Dashboard &rarr;</span>
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <Link
                  to="/login"
                  style={{
                    backgroundColor: '#f59e0b',
                    color: '#0f172a',
                    padding: '1rem 2.5rem',
                    borderRadius: '10px',
                    fontSize: '1.15rem',
                    fontWeight: 900,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    boxShadow: '0 8px 24px rgba(245, 158, 11, 0.45)',
                    transition: 'all 0.2s ease',
                    border: '2px solid #ffffff',
                  }}
                  className="gov-proceed-btn"
                >
                  <Lock size={20} />
                  <span>{language === 'kn' ? 'ಪ್ರವೇಶಿಸಿ • ಪೋರ್ಟಲ್ ಲಾಗಿನ್' : language === 'hi' ? 'पोर्टल लॉगिन करें' : 'Proceed to Portal Login'}</span>
                  <ArrowRight size={20} />
                </Link>

                <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                  Secure dual login gateway for <strong>Voting Citizens</strong> and <strong>Authorized Government Authorities</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================================
          INTRODUCTION OF THE PLATFORM (3 PILLARS - NO USAGE EXPOSED BEFORE LOGIN)
      ========================================================================== */}
      <section style={{ padding: '4rem 1.5rem', maxWidth: '1140px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span
            style={{
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              padding: '0.25rem 0.85rem',
              borderRadius: '9999px',
              fontSize: '0.76rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Digital Governance &amp; Social Audit Mandate
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#0f294a', marginTop: '0.5rem', marginBottom: '0.4rem' }}>
            Introduction to MahitiSetu
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.96rem', maxWidth: '640px', margin: '0 auto' }}>
            Built under Karnataka Section 4 Public Transparency Directives to guarantee citizen oversight over public works and state expenditure.
          </p>
        </div>

        {/* 3 Core Introduction Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          {/* Pillar 1: Public Fund Transparency */}
          <div
            className="card"
            style={{
              borderRadius: '16px',
              padding: '2rem',
              borderTop: '4px solid #0284c7',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <Coins size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.55rem' }}>
              {language === 'kn' ? '1. 100% ನಿಧಿ ಟ್ರ್ಯಾಕಿಂಗ್' : '1. 100% Fund Tracking'}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6 }}>
              {language === 'kn'
                ? 'ರಾಜ್ಯ ಬಜೆಟ್‌ನಲ್ಲಿ ಹಂಚಿಕೆಯಾದ ಪ್ರತಿ ರೂಪಾಯಿಯನ್ನು ಪರಿಶೀಲಿಸಿ. ಮಂಜೂರಾದ ಅನುದಾನ, ಗುತ್ತಿಗೆದಾರರ ಬಿಡುಗಡೆ ಆದೇಶಗಳು ಮತ್ತು ಬಾಕಿ ಮೊತ್ತವನ್ನು ನೈಜ ಸಮಯದಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.'
                : 'Inspect every rupee allocated in the state budget. Track sanctioned budget outlays, contractor disbursement orders, and remaining balances across departments in real-time.'}
            </p>
          </div>

          {/* Pillar 2: Geotagged Field Evidence */}
          <div
            className="card"
            style={{
              borderRadius: '16px',
              padding: '2rem',
              borderTop: '4px solid #f59e0b',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#fef3c7',
                color: '#b45309',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <Camera size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.55rem' }}>
              {language === 'kn' ? '2. ಜಿಯೋಟ್ಯಾಗ್ ಸಾಕ್ಷ್ಯಗಳು' : '2. Geotagged Evidence'}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6 }}>
              {language === 'kn'
                ? 'DGPS ನಿರ್ದೇಶಾಂಕಗಳು ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ಸ್ಥಳ ತಪಾಸಣೆ ಫೋಟೋಗಳು, ಪ್ರಯೋಗಾಲಯ ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಾ ವರದಿಗಳು ಮತ್ತು ಮಾಪನ ಪುಸ್ತಕ (MB) ದಾಖಲೆಗಳು.'
                : 'Physical ground inspection photos tagged with real DGPS coordinates and timestamps, accompanied by digitally signed laboratory quality test reports and Measurement Book (MB) records.'}
            </p>
          </div>

          {/* Pillar 3: Citizen Social Audit */}
          <div
            className="card"
            style={{
              borderRadius: '16px',
              padding: '2rem',
              borderTop: '4px solid #10b981',
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem',
              }}
            >
              <Vote size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f294a', marginBottom: '0.55rem' }}>
              {language === 'kn' ? '3. ನಾಗರಿಕ ಸಾಮಾಜಿಕ ಪರಿಶೋಧನೆ' : '3. Citizen Social Audit'}
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.6 }}>
              {language === 'kn'
                ? 'ನೋಂದಾಯಿತ ಮತದಾರರು ತಮ್ಮ ವೋಟರ್ ಐಡಿ (EPIC) ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ ತಮ್ಮ ತಾಲೂಕಿನ ಕಾಮಗಾರಿಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು ಮತ್ತು ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಬಹುದು.'
                : 'Registered voting citizens authenticate using their Voter ID (EPIC) to view works in their resident taluk, record observations, and submit confidential discrepancy complaints directly to state vigilance.'}
            </p>
          </div>
        </div>

        {/* Next Step Banner at Bottom of Landing Page */}
        <div
          style={{
            marginTop: '3.5rem',
            backgroundColor: '#0f294a',
            color: '#ffffff',
            borderRadius: '16px',
            padding: '2.5rem',
            textAlign: 'center',
            boxShadow: '0 8px 24px rgba(15, 41, 74, 0.15)',
            border: '2px solid #38bdf8',
          }}
        >
          <div style={{ fontSize: '0.82rem', color: '#f59e0b', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>
            {language === 'kn' ? 'ಮುಂದಿನ ಹಂತ' : 'Next Step'}
          </div>
          <h3 style={{ fontSize: '1.65rem', fontWeight: 900, marginBottom: '0.75rem' }}>
            {language === 'kn' ? 'ನಾಗರಿಕ ಪರಿಶೋಧನೆ ಮತ್ತು ಅಧಿಕಾರಿ ಪೋರ್ಟಲ್ ಪ್ರವೇಶಿಸಿ' : 'Access Citizen Audit & Authority Portals'}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '0.92rem', maxWidth: '640px', margin: '0 auto 1.75rem', lineHeight: 1.5 }}>
            {language === 'kn'
              ? 'ಜಿಯೋಟ್ಯಾಗ್ ಫೋಟೋಗಳನ್ನು ವೀಕ್ಷಿಸಲು, ತಾಲೂಕು ಯೋಜನೆ ನಿಧಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಮತ್ತು ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಲು ಅಥವಾ ಪರಿಶೀಲಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ.'
              : 'To inspect geotagged photos, check taluk project funds, file social audit complaints, or review department approvals, please authenticate on the official login page.'}
          </p>

          <Link
            to="/login"
            style={{
              backgroundColor: '#f59e0b',
              color: '#0f172a',
              padding: '0.85rem 2.25rem',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: 900,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)',
            }}
          >
            <span>{language === 'kn' ? 'ಲಾಗಿನ್ ಪುಟಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ →' : 'Proceed to Login →'}</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default LandingIntro;
