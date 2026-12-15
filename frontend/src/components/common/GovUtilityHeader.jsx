import React, { useState, useEffect } from 'react';
import { useLanguage, LANGUAGES } from '../../context/LanguageContext';
import { Calendar, Globe, Contrast, ZoomIn, ZoomOut } from 'lucide-react';

const GovUtilityHeader = () => {
  const {
    language,
    changeLanguage,
    t,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    zoomLevel,
    zoomIn,
    zoomOut,
    resetZoom,
    highContrast,
    toggleHighContrast,
  } = useLanguage();

  const [currentDateTime, setCurrentDateTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      setCurrentDateTime(now.toLocaleString('en-IN', options) + ' IST');
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="gov-top-header" role="banner">
      {/* Indian Tricolor Strip at very top */}
      <div
        style={{
          height: '4px',
          width: '100%',
          background: 'linear-gradient(90deg, #FF9933 33.3%, #FFFFFF 33.3%, #FFFFFF 66.6%, #138808 66.6%)',
        }}
      />

      {/* Official Government Utility Bar */}
      <div
        style={{
          backgroundColor: '#1e293b',
          color: '#f1f5f9',
          fontSize: '0.785rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '0.3rem 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          {/* Left: Gov of Karnataka & India Sovereign Identity */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{ color: '#fb923c' }}>●</span> {t('gokTitle')}
            </span>
            <span style={{ color: '#64748b' }}>|</span>
            <span style={{ color: '#cbd5e1' }}>{t('goiTitle')}</span>
            <span style={{ color: '#64748b' }}>|</span>
            <a
              href="#main-content"
              style={{
                color: '#38bdf8',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            >
              {t('skipToMain')}
            </a>
          </div>

          {/* Right: Accessibility + Date + Language Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            {/* Live IST Clock */}
            <div
              style={{
                display: 'none',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#94a3b8',
                fontSize: '0.74rem',
              }}
              className="gov-date-display"
            >
              <Calendar size={13} color="#38bdf8" />
              <span>{currentDateTime}</span>
            </div>

            {/* Page Zoom In / Out Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', backgroundColor: '#0f172a', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
              <button
                type="button"
                onClick={zoomOut}
                title="Zoom Out Page"
                style={{
                  background: 'none',
                  border: 'none',
                  color: zoomLevel <= 60 ? '#64748b' : '#ffffff',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 0.2rem',
                }}
              >
                <ZoomOut size={13} />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                title="Reset Page Zoom to 100%"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#38bdf8',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  minWidth: '34px',
                  textAlign: 'center',
                  padding: 0,
                }}
              >
                {zoomLevel}%
              </button>
              <button
                type="button"
                onClick={zoomIn}
                title="Zoom In Page"
                style={{
                  background: 'none',
                  border: 'none',
                  color: zoomLevel >= 150 ? '#64748b' : '#ffffff',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '0 0.2rem',
                }}
              >
                <ZoomIn size={13} />
              </button>
            </div>

            {/* Font Size Adjusters (A- | A | A+) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', backgroundColor: '#0f172a', padding: '0.15rem 0.35rem', borderRadius: '4px' }}>
              <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginRight: '0.2rem' }}>A:</span>
              <button
                type="button"
                onClick={decreaseFontSize}
                title="Decrease Font Size"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  padding: '0 0.25rem',
                }}
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFontSize}
                title="Default Font Size"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  padding: '0 0.25rem',
                }}
              >
                A
              </button>
              <button
                type="button"
                onClick={increaseFontSize}
                title="Increase Font Size"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  padding: '0 0.25rem',
                }}
              >
                A+
              </button>
            </div>

            {/* High Contrast Toggle */}
            <button
              type="button"
              onClick={toggleHighContrast}
              title={highContrast ? t('normalContrast') : t('highContrast')}
              style={{
                background: highContrast ? '#eab308' : '#0f172a',
                color: highContrast ? '#000000' : '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '0.18rem 0.45rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              <Contrast size={13} />
              <span>{highContrast ? t('normalContrast') : t('highContrast')}</span>
            </button>

            {/* Primary Language Dropdown (English, Kannada, Hindi, Marathi) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Globe size={14} color="#38bdf8" />
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value)}
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  border: '1px solid #475569',
                  borderRadius: '4px',
                  padding: '0.15rem 0.45rem',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  outline: 'none',
                }}
                aria-label="Select Portal Language"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Google Website Translator Anchor for Any Language */}
            <div id="google_translate_element" style={{ display: 'inline-block' }} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default GovUtilityHeader;

