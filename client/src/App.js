import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';

// Public Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Protected Pages
import Dashboard from './pages/Dashboard';
import DonorDashboard from './pages/donor/DonorDashboard';
import RecipientDashboard from './pages/recipient/RecipientDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Donor Pages
import ScheduleDonation from './pages/donor/ScheduleDonation';
import DonationHistory from './pages/donor/DonationHistory';
import DonorProfile from './pages/donor/DonorProfile';

// Recipient Pages
import BloodRequest from './pages/recipient/BloodRequest';
import RequestHistory from './pages/recipient/RequestHistory';
import RecipientProfile from './pages/recipient/RecipientProfile';

// Admin Pages
import AdminInventory from './pages/admin/AdminInventory';
import AdminRequests from './pages/admin/AdminRequests';
import AdminDonations from './pages/admin/AdminDonations';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAnalytics from './pages/admin/AdminAnalytics';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Main App Layout
const AppLayout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {user && <Navbar />}
      <main className={`${user ? 'pt-20' : ''}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
};

// App Component
const App = () => {
  return (
    <AuthProvider>
      <AppLayout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* Donor Routes */}
          <Route 
            path="/donor" 
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/donor/schedule" 
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <ScheduleDonation />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/donor/history" 
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonationHistory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/donor/profile" 
            element={
              <ProtectedRoute allowedRoles={['donor']}>
                <DonorProfile />
              </ProtectedRoute>
            } 
          />

          {/* Recipient Routes */}
          <Route 
            path="/recipient" 
            element={
              <ProtectedRoute allowedRoles={['recipient']}>
                <RecipientDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipient/request" 
            element={
              <ProtectedRoute allowedRoles={['recipient']}>
                <BloodRequest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipient/history" 
            element={
              <ProtectedRoute allowedRoles={['recipient']}>
                <RequestHistory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/recipient/profile" 
            element={
              <ProtectedRoute allowedRoles={['recipient']}>
                <RecipientProfile />
              </ProtectedRoute>
            } 
          />

          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/inventory" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminInventory />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/requests" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminRequests />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/donations" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDonations />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/analytics" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminAnalytics />
              </ProtectedRoute>
            } 
          />

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </AuthProvider>
  );
};

export default App; 