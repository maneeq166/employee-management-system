import React from 'react';
import Icon from './Icon.jsx';

const TopNavbar = ({ title, subtitle, user }) => {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between max-w-full">
      <div>
        {subtitle && <p className="text-sm uppercase tracking-wide text-gray-500">{subtitle}</p>}
        <h1 className="text-2xl font-semibold text-gray-900 mt-2">{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3 max-w-full">
        <div className="relative w-full sm:w-auto">
          <Icon name="search" className="h-4 w-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search"
            className="pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 w-full max-w-[220px]"
          />
        </div>
        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg px-4 py-2 max-w-full">
          <div className="h-9 w-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-semibold">
            {user?.name?.slice(0, 2).toUpperCase() || 'HC'}
          </div>
          <div className="leading-tight">
            <p className="text-sm font-medium text-gray-900 max-w-[160px] truncate">{user?.name || 'Guest'}</p>
            <p className="text-xs text-gray-600 capitalize">{user?.role || 'employee'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopNavbar;
