import React from 'react';

const styles = {
  approved: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  rejected: 'bg-red-100 text-red-700',
  paid: 'bg-green-100 text-green-700'
};

const Badge = ({ status = '' }) => {
  const key = String(status).toLowerCase();
  const displayStatus = status || 'Unknown';
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${styles[key] || 'bg-gray-100 text-gray-700'}`}>
      {displayStatus}
    </span>
  );
};

export default Badge;
