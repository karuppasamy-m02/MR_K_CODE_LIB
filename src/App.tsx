// =========================================================================
// MR K CODE LIBRARY - ROUTE CONFIGURATION
// =========================================================================

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CodeLibraryPage } from './pages/CodeLibraryPage';
import { WebDevelopmentLibraryPage } from './pages/WebDevelopmentLibraryPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { AgentDocsPage } from './pages/AgentDocsPage';
import { AgentIntegrationsPage } from './pages/AgentIntegrationsPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AdminPage } from './pages/AdminPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { useProjectStore } from './store/useProjectStore';
import { useIntegrationStore } from './store/useIntegrationStore';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { useAuthStore } from './store/useAuthStore';

// Protected Admin Route Guard
const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAdmin, isAuthenticated } = useAuthStore();
  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  const { initLibrary } = useProjectStore();
  const { initIntegrations } = useIntegrationStore();
  const { initWorkspace } = useWorkspaceStore();

  useEffect(() => {
    // Initialize persistent stores on mount
    initLibrary();
    initIntegrations();
    initWorkspace();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/library" element={<CodeLibraryPage />} />
          <Route path="/library/web-development" element={<WebDevelopmentLibraryPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/api-docs" element={<AgentDocsPage />} />
          <Route path="/integrations" element={<AgentIntegrationsPage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminPage />
              </ProtectedAdminRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
