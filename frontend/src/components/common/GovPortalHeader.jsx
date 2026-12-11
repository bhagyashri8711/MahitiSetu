import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldCheck, PhoneCall, CheckCircle } from 'lucide-react';

const GovPortalHeader = () => {
  const { t, language } = useLanguage();

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderBottom: '2px solid #0284c7',
        padding: '0.85rem 0',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        {/* Left: National & State Emblems + Portal Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          {/* Ashoka Lion Capital (Satyameva Jayate) SVG Emblem */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }} title="National Portal of India / Govt of Karnataka">
            <svg
              width="46"
              height="58"
              viewBox="0 0 100 130"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Emblem of India"
              style={{ flexShrink: 0 }}
            >
              {/* Ashoka Pillar Lion Capital Stylized Vector */}
              <circle cx="50" cy="38" r="30" fill="#0f294a" />
              <path d="M30 35 Q50 15 70 35 Q65 60 50 62 Q35 60 30 35 Z" fill="#b45309" />
              <circle cx="42" cy="32" r="3" fill="#ffffff" />
              <circle cx="58" cy="32" r="3" fill="#ffffff" />
              <rect x="25" y="65" width="50" height="8" rx="2" fill="#0f294a" />
              {/* Ashoka Chakra Wheel */}
              <circle cx="50" cy="85" r="14" stroke="#000080" strokeWidth="3" fill="#ffffff" />
              <circle cx="50" cy="85" r="3" fill="#000080" />
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="50"
                  y1="85"
                  x2={50 + 13 * Math.cos((i * Math.PI) / 6)}
                  y2={85 + 13 * Math.sin((i * Math.PI) / 6)}
                  stroke="#000080"
                  strokeWidth="1"
                />
              ))}
              {/* Base Pedestal with Satyameva Jayate */}
              <rect x="18" y="104" width="64" height="10" rx="3" fill="#1e293b" />
              <text x="50" y="124" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#0f294a">
                सत्यमेव जयते
              </text>
            </svg>
          </Link>

          {/* Karnataka Gandaberunda Crest Indicator */}
          <div
            style={{
              width: '1px',
              height: '52px',
              backgroundColor: '#cbd5e1',
              display: 'inline-block',
            }}
          />

          {/* Portal Title & Subtitle (Trilingual: Kannada, English, Hindi) */}
          <div>
            <Link to="/" style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f294a', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  ಮಾಹಿತಿಸೇತು
                </span>
                <span style={{ color: '#cbd5e1', fontWeight: 300 }}>|</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0284c7', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  MahitiSetu
                </span>
                <span style={{ color: '#cbd5e1', fontWeight: 300 }}>|</span>
                <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f59e0b', letterSpacing: '-0.01em', lineHeight: 1.1 }}>
                  माहितीसेतु
                </span>
              </div>
            </Link>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginTop: '0.2rem' }}>
              {t('portalSubtitle')}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}>
              {t('portalTagline')}
            </div>
          </div>
        </div>

        {/* Right: Digital India Badge & Citizen Social Audit Helpline */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          {/* Janaspandana Helpline */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              padding: '0.4rem 0.8rem',
              borderRadius: '8px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <PhoneCall size={16} />
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase' }}>
                {t('socialAuditHelpline')}
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0f294a' }}>
                1213 <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>({t('tollFree')})</span>
              </div>
            </div>
          </div>

          {/* Digital India & RTI Emblem Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              padding: '0.4rem 0.8rem',
              borderRadius: '8px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                backgroundColor: '#1e40af',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '0.75rem',
              }}
            >
              DI
            </div>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#1e3a8a' }}>
                {t('digitalIndia')}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#0284c7', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <CheckCircle size={11} /> {t('socialAuditCompliant')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GovPortalHeader;

