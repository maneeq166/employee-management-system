import React from 'react';
import Sidebar from '../components/Sidebar.jsx';
import TopNavbar from '../components/TopNavbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const AppLayout = ({ navItems, title, subtitle, children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex h-screen overflow-hidden">
      <Sidebar items={navItems} onSignOut={logout} />
      <main className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
          <TopNavbar title={title} subtitle={subtitle} user={user} />
          <div className="max-w-full overflow-hidden">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default AppLayout;
