import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/common/Navbar';
import GovLeftSidebar from './components/common/GovLeftSidebar';
import Footer from './components/common/Footer';

// Pages
import LandingIntro from './pages/LandingIntro';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Departments from './pages/Departments';
import FileComplaint from './pages/FileComplaint';
import TrackComplaint from './pages/TrackComplaint';
import TransparencyDashboard from './pages/TransparencyDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import VotingCitizenDashboard from './pages/VotingCitizenDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Protected Route wrapper: "before login there should not be appearance of any of the features for usage for voters as well as the authority"
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0', fontSize: '1rem', color: '#0f294a' }}>
        Authenticating Government Portal Session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (['official', 'admin', 'auditor'].includes(user.role)) {
      return <Navigate to="/admin?tab=complaints" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Navbar onToggleSidebar={() => setSidebarOpen((prev) => !prev)} isSidebarOpen={sidebarOpen} />

      {/* Main Layout: Left Sidebar is ONLY rendered after successful login */}
      <div className="gov-layout-wrapper" style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 180px)', position: 'relative' }}>
        {/* Left Side Navigation Bar - Unlocked exclusively after login */}
        {isAuthenticated && (
          <GovLeftSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        {/* Mobile Backdrop */}
        {isAuthenticated && sidebarOpen && (
          <div
            className="gov-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            role="presentation"
            aria-label="Close navigation"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 89,
            }}
          />
        )}

        {/* Main Content View */}
        <main id="main-content" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <Routes>
            {/* Page 1: Introduction Landing Page with project name in 3 languages (Kannada, English, Hindi) */}
            <Route path="/" element={<LandingIntro />} />

            {/* Page 2: Immediately the Login Page with both Voter Login & Authenticated Authority Login */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Feature Routes: Guarded against unauthenticated usage */}
            <Route
              path="/citizen-dashboard"
              element={
                <ProtectedRoute allowedRoles={['citizen', 'admin']}>
                  <VotingCitizenDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <Projects />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects/:id"
              element={
                <ProtectedRoute>
                  <ProjectDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <ProtectedRoute>
                  <Departments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transparency"
              element={
                <ProtectedRoute>
                  <TransparencyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/file-complaint"
              element={
                <ProtectedRoute allowedRoles={['citizen']}>
                  <FileComplaint />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track-complaint"
              element={
                <ProtectedRoute>
                  <TrackComplaint />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin', 'official', 'auditor']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
