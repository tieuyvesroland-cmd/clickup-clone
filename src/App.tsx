import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SaveIndicator } from "@/components/ui/save-indicator";
import { AppProvider, useApp } from "@/contexts/AppContext";
import { ErrorBoundary, withErrorBoundary } from "@/components/ErrorBoundary";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import InboxPage from "./pages/InboxPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import DepartmentDetail from "./pages/DepartmentDetail";
import Projects from "./pages/Projects";
import MyTasksPage from "./pages/MyTasksPage";
import TeamsPage from "./pages/TeamsPage";
import CalendarPage from "./pages/CalendarPage";
import FavoritesPage from "./pages/FavoritesPage";
import TasksPage from "./pages/TasksPage";
import UserManagementPage from "./pages/UserManagementPage";
import SettingsPage from "./pages/SettingsPage";
import ProjectDetail from "./pages/ProjectDetail";
import AppLayout from "./components/layout/AppLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Wrap components with error boundaries
const SafeDashboard = withErrorBoundary(Dashboard);
const SafeInboxPage = withErrorBoundary(InboxPage);
const SafeDepartmentsPage = withErrorBoundary(DepartmentsPage);
const SafeDepartmentDetail = withErrorBoundary(DepartmentDetail);
const SafeProjects = withErrorBoundary(Projects);
const SafeMyTasksPage = withErrorBoundary(MyTasksPage);
const SafeTasksPage = withErrorBoundary(TasksPage);
const SafeTeamsPage = withErrorBoundary(TeamsPage);
const SafeCalendarPage = withErrorBoundary(CalendarPage);
const SafeFavoritesPage = withErrorBoundary(FavoritesPage);
const SafeUserManagementPage = withErrorBoundary(UserManagementPage);
const SafeSettingsPage = withErrorBoundary(SettingsPage);
const SafeProjectDetail = withErrorBoundary(ProjectDetail);
const SafeAppLayout = withErrorBoundary(AppLayout);

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = useApp();
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route element={<ProtectedRoute><SafeAppLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<SafeDashboard />} />
          <Route path="/inbox" element={<SafeInboxPage />} />
          <Route path="/departments" element={<SafeDepartmentsPage />} />
          <Route path="/departments/:id" element={<SafeDepartmentDetail />} />
          <Route path="/projects" element={<SafeProjects />} />
          <Route path="/tasks" element={<SafeTasksPage />} />
          <Route path="/my-tasks" element={<SafeMyTasksPage />} />
          <Route path="/tasks/assigned" element={<SafeMyTasksPage />} />
          <Route path="/tasks/today" element={<SafeMyTasksPage />} />
          <Route path="/tasks/overdue" element={<SafeMyTasksPage />} />
          <Route path="/teams" element={<SafeTeamsPage />} />
          <Route path="/calendar" element={<SafeCalendarPage />} />
          <Route path="/favorites" element={<SafeFavoritesPage />} />
          <Route path="/users" element={<SafeUserManagementPage />} />
          <Route path="/settings" element={<SafeSettingsPage />} />
          <Route path="/projects/:id" element={<SafeProjectDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}

const App = () => {
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);
  
  const handleGlobalError = (error: Error, errorInfo: any) => {
    // Log to external service in production
    if (process.env.NODE_ENV === 'production') {
      console.error('Global error caught:', error, errorInfo);
      // Here you could send to an error reporting service
    }
  };

  return (
    <div translate="no" className="notranslate">
      <ErrorBoundary onError={handleGlobalError}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <SaveIndicator show={showSaveIndicator} />
            <BrowserRouter>
              <AppProvider>
                <AppRoutes />
              </AppProvider>
            </BrowserRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </div>
  );
};

export default App;
