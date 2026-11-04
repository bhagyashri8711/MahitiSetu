import React from 'react';

const Badge = ({ status }) => {
  const getBadgeClass = (s = '') => {
    switch (s.toLowerCase()) {
      case 'completed':
      case 'resolved':
      case 'approved':
        return 'badge-success';
      case 'in progress':
      case 'under review':
      case 'site inspection scheduled':
        return 'badge-info';
      case 'delayed':
      case 'halted':
      case 'critical':
      case 'rejected':
        return 'badge-danger';
      case 'proposed':
      case 'submitted':
      case 'tendering':
      default:
        return 'badge-warning';
    }
  };

  return <span className={`badge ${getBadgeClass(status)}`}>{status}</span>;
};

export default Badge;

