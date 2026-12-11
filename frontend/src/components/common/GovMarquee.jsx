import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Megaphone } from 'lucide-react';

const GovMarquee = () => {
  const { t } = useLanguage();

  return (
    <div
      style={{
        backgroundColor: '#fff7ed',
        borderBottom: '1px solid #fed7aa',
        display: 'flex',
        alignItems: 'center',
        padding: '0.35rem 0',
        fontSize: '0.8rem',
        overflow: 'hidden',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        {/* Urgent Announcement Badge */}
        <div
          style={{
            backgroundColor: '#ea580c',
            color: '#ffffff',
            padding: '0.2rem 0.65rem',
            borderRadius: '4px',
            fontWeight: 800,
            fontSize: '0.72rem',
            textTransform: 'uppercase',
            letterSpacing: '0.03em',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            flexShrink: 0,
            boxShadow: '0 1px 3px rgba(234, 88, 12, 0.3)',
          }}
        >
          <Megaphone size={13} /> {t('circular')}
        </div>

        {/* Marquee Text */}
        <div style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <marquee behavior="scroll" direction="left" scrollamount="5" style={{ color: '#9a3412', fontWeight: 600 }}>
            {t('latestNotice')}
          </marquee>
        </div>
      </div>
    </div>
  );
};

export default GovMarquee;

