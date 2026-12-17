import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { BoardViewPage } from './pages/BoardViewPage';
import { AutoReviewDashboardPage } from './pages/autoreview/AutoReviewDashboardPage';
import { ReviewsPage } from './pages/autoreview/ReviewsPage';
import { RepositoriesPage } from './pages/autoreview/RepositoriesPage';
import { AgentPipelinePage } from './pages/autoreview/AgentPipelinePage';
import { EvaluationPage } from './pages/autoreview/EvaluationPage';
import { AblationStudiesPage } from './pages/autoreview/AblationStudiesPage';
import { SettingsPage } from './pages/autoreview/SettingsPage';
import { WebhooksPage } from './pages/autoreview/WebhooksPage';
import { clearStoredSession, getStoredSession } from './services/authService';

function ProtectedRoute({ session, children }) {
  if (!session?.token || !session?.user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ session, children }) {
  if (session?.token && session?.user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export function App() {
  const [session, setSession] = useState(() => getStoredSession());

  function handleLogout() {
    clearStoredSession();
    setSession(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnlyRoute session={session}>
              <LoginPage onLoginSuccess={(nextSession) => setSession(nextSession)} />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute session={session}>
              <RegisterPage onRegisterSuccess={(nextSession) => setSession(nextSession)} />
            </PublicOnlyRoute>
          }
        />

        {/* AutoReview 8 Core Modules */}
        <Route path="/dashboard" element={<ProtectedRoute session={session}><AutoReviewDashboardPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/reviews" element={<ProtectedRoute session={session}><ReviewsPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/repositories" element={<ProtectedRoute session={session}><RepositoriesPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/pipeline" element={<ProtectedRoute session={session}><AgentPipelinePage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/evaluation" element={<ProtectedRoute session={session}><EvaluationPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/ablation" element={<ProtectedRoute session={session}><AblationStudiesPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute session={session}><SettingsPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/webhooks" element={<ProtectedRoute session={session}><WebhooksPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />

        {/* Preserved TaskBoard Routes */}
        <Route path="/boards" element={<ProtectedRoute session={session}><DashboardPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />
        <Route path="/boards/:id" element={<ProtectedRoute session={session}><BoardViewPage user={session?.user} onLogout={handleLogout} /></ProtectedRoute>} />

        <Route
          path="*"
          element={<Navigate to={session ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
