import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/shared/ProtectedRoute';

import HomePage from './pages/customer/HomePage';
import MenuPage from './pages/customer/MenuPage';
import OrderStatusPage from './pages/customer/OrderStatusPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminMenuPage from './pages/admin/AdminMenuPage';
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage';
import AdminOpeningHoursPage from './pages/admin/AdminOpeningHoursPage';
import AdminStaffPage from './pages/admin/AdminStaffPage';
import AdminGalleryPage from './pages/admin/AdminGalleryPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <LanguageProvider>
            <ToastProvider>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/order/:reference" element={<OrderStatusPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin" element={<Navigate to="/admin/orders" replace />} />
                <Route path="/admin/orders" element={
                  <ProtectedRoute><AdminOrdersPage /></ProtectedRoute>
                } />
                <Route path="/admin/menu" element={
                  <ProtectedRoute><AdminMenuPage /></ProtectedRoute>
                } />
                <Route path="/admin/notifications" element={
                  <ProtectedRoute><AdminNotificationsPage /></ProtectedRoute>
                } />
                <Route path="/admin/opening-hours" element={
                  <ProtectedRoute><AdminOpeningHoursPage /></ProtectedRoute>
                } />
                <Route path="/admin/staff" element={
                  <ProtectedRoute><AdminStaffPage /></ProtectedRoute>
                } />
                <Route path="/admin/gallery" element={
                  <ProtectedRoute><AdminGalleryPage /></ProtectedRoute>
                } />
                <Route path="/admin/reports" element={
                  <ProtectedRoute><AdminReportsPage /></ProtectedRoute>
                } />
              </Routes>
            </ToastProvider>
          </LanguageProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
