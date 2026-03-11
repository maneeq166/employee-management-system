import React from 'react';
import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';

const Sidebar = ({ items = [], onSignOut, footerLabel }) => {
  return (
    <aside className="w-[260px] flex-shrink-0 bg-white border-r border-gray-200 h-screen flex flex-col">
      <div className="px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-lg font-semibold">
            HC
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.12em] text-gray-800">HR Cloud</p>
            <p className="text-xs text-gray-600">Employee Productivity</p>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 flex-1 overflow-y-auto overflow-x-hidden">
        <p className="px-3 text-xs uppercase tracking-wide text-gray-500 mb-3">Workspace</p>
        <nav className="space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm rounded-lg transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <Icon name={item.icon} className="h-5 w-5 text-current" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="px-4 py-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm rounded-lg text-gray-600 hover:bg-gray-100"
        >
          <Icon name="logout" className="h-5 w-5 text-current" />
          <span>{footerLabel || 'Sign Out'}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
