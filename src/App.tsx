import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '@/store/authStore';
import { ThemeProvider } from '@/store/themeStore';
import { ToastProvider } from '@/components/ui/Toast';
import { LmsShell } from '@/layouts/LmsShell';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CoursePlayerPage } from '@/pages/CoursePlayerPage';
import { AssignmentSandboxPage } from '@/pages/AssignmentSandboxPage';
import { AssessmentsPage } from '@/pages/AssessmentsPage';
import { CertificatesPage } from '@/pages/CertificatesPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app text-fg-secondary text-body-md">
        Loading your learning workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  element={
                    <ProtectedRoute>
                      <LmsShell />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/courses/:courseId" element={<CoursePlayerPage />} />
                  <Route path="/sandbox" element={<AssignmentSandboxPage />} />
                  <Route path="/assessments" element={<AssessmentsPage />} />
                  <Route path="/certificates" element={<CertificatesPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
