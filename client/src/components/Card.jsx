import React from 'react';

const Card = ({ children, className = '' }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm p-5 max-w-full overflow-hidden ${className}`}>
    {children}
  </div>
);

export default Card;
