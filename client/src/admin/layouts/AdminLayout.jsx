import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

const AdminLayout = ({ requiredRole }) => {
  const { user } = useAdminAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={`/admin/${user.role}`} replace />;
  }

  const getPageTitle = (pathname) => {
    if (pathname === '/admin/tc') return 'TC Dashboard';
    if (pathname === '/admin/rpf') return 'RPF Dashboard';
    if (pathname === '/admin/rpf/alerts') return 'Live Alerts';
    if (pathname === '/admin/rpf/log') return 'Incident Log';
    return 'Command Center';
  };
  return (
    <div className="flex h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-hidden font-sans selection:bg-blue-500/30 transition-colors duration-300">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar title={getPageTitle(location.pathname)} />
        <main className="flex-1 overflow-auto p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[var(--bg-elevated)] via-[var(--bg-primary)] to-[var(--bg-secondary)] transition-colors duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
