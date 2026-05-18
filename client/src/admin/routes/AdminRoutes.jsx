import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider, useAdminAuth } from '../context/AdminAuthContext';
import AdminLayout from '../layouts/AdminLayout';
import Login from '../pages/Login';
import TCDashboard from '../pages/TCDashboard';
import RPFDashboard from '../pages/RPFDashboard';
import RPFAlerts from '../pages/RPFAlerts';
import RPFLog from '../pages/RPFLog';

// Helper component to redirect based on auth status
const AuthRedirect = () => {
  const { user } = useAdminAuth();
  
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  
  if (user.role === 'tc') {
    return <Navigate to="/admin/tc" replace />;
  } else if (user.role === 'rpf') {
    return <Navigate to="/admin/rpf" replace />;
  }
  
  return <Navigate to="/admin/login" replace />;
};

const AdminRoutesContent = () => {
  return (
    <Routes>
      <Route path="/" element={<AuthRedirect />} />
      <Route path="/login" element={<Login />} />
      
      {/* TC Routes */}
      <Route element={<AdminLayout requiredRole="tc" />}>
        <Route path="/tc" element={<TCDashboard />} />
      </Route>
      
      {/* RPF Routes */}
      <Route element={<AdminLayout requiredRole="rpf" />}>
        <Route path="/rpf" element={<RPFDashboard />} />
        <Route path="/rpf/alerts" element={<RPFAlerts />} />
        <Route path="/rpf/log" element={<RPFLog />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<AuthRedirect />} />
    </Routes>
  );
};

export default function AdminRoutes() {
  return (
    <AdminAuthProvider>
      <AdminRoutesContent />
    </AdminAuthProvider>
  );
}
