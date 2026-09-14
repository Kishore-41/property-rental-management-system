import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages
import { CatalogPage } from '../pages/public/CatalogPage';
import { PropertyDetailPage } from '../pages/public/PropertyDetailPage';
import { LoginPage } from '../pages/public/LoginPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { UnauthorizedPage } from '../pages/public/UnauthorizedPage';

// Portal Dashboards
import { TenantDashboardPage } from '../pages/tenant/TenantDashboardPage';
import { OwnerDashboardPage } from '../pages/owner/OwnerDashboardPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Catalog & Auth Routes */}
      <Route path="/" element={<CatalogPage />} />
      <Route path="/properties/:id" element={<PropertyDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Tenant Protected Portal */}
      <Route element={<ProtectedRoute allowedRoles={['TENANT']} />}>
        <Route path="/tenant/dashboard" element={<TenantDashboardPage />} />
      </Route>

      {/* Owner Protected Portal */}
      <Route element={<ProtectedRoute allowedRoles={['OWNER', 'ADMIN']} />}>
        <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
      </Route>

      {/* Admin Protected Portal */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
