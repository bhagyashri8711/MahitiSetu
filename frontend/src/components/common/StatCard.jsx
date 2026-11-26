import React from 'react';

const StatCard = ({ icon: Icon, label, value, subtext, color = 'var(--primary)' }) => {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1.15rem',
        padding: '1.35rem 1.25rem',
        background: '#ffffff',
        border: '1.5px solid #e2e8f0',
        borderRadius: '14px',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.05)',
        height: '100%',
        minHeight: '110px',
      }}
    >
      <div
        style={{
          backgroundColor: `${color}18`,
          color: color,
          width: '52px',
          height: '52px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={26} strokeWidth={2.2} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: '1.65rem',
            fontWeight: 800,
            color: 'var(--secondary)',
            margin: '0.15rem 0',
            lineHeight: 1.2,
          }}
        >
          {value}
        </div>
        {subtext && (
          <div
            style={{
              fontSize: '0.775rem',
              color: '#64748b',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
