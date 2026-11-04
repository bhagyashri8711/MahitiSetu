import React from 'react';

const StatCard = ({ icon: Icon, label, value, subtext, color = 'var(--primary)' }) => {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
      <div
        style={{
          backgroundColor: `${color}15`,
          color: color,
          padding: '0.85rem',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={26} />
      </div>
      <div>
        <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </div>
        <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--secondary)', margin: '0.2rem 0' }}>
          {value}
        </div>
        {subtext && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;

