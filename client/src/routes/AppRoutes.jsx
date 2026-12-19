import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoadingState from '../components/common/LoadingState.jsx';
import MainLayout from '../layouts/MainLayout.jsx';

const DashboardPage = lazy(() => import('../pages/DashboardPage.jsx'));
const AnalysisPage = lazy(() => import('../pages/AnalysisPage.jsx'));
const ComparisonPage = lazy(() => import('../pages/ComparisonPage.jsx'));
const InsightsPage = lazy(() => import('../pages/InsightsPage.jsx'));
const SimulatorPage = lazy(() => import('../pages/SimulatorPage.jsx'));
const ReportsPage = lazy(() => import('../pages/ReportsPage.jsx'));
const SettingsPage = lazy(() => import('../pages/SettingsPage.jsx'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

function withSuspense(Component) {
  return (
    <Suspense fallback={<LoadingState label="Loading workspace module…" />}>
      <Component />
    </Suspense>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={withSuspense(DashboardPage)} />
        <Route path="/analysis" element={withSuspense(AnalysisPage)} />
        <Route path="/comparison" element={withSuspense(ComparisonPage)} />
        <Route path="/insights" element={withSuspense(InsightsPage)} />
        <Route path="/simulator" element={withSuspense(SimulatorPage)} />
        <Route path="/reports" element={withSuspense(ReportsPage)} />
        <Route path="/settings" element={withSuspense(SettingsPage)} />

        {/* Backwards-compatible redirects for Phase 2 routes */}
        <Route path="/upload" element={<Navigate to="/analysis?tab=upload" replace />} />
        <Route path="/extraction" element={<Navigate to="/analysis?tab=extract" replace />} />
        <Route path="/tco" element={<Navigate to="/comparison?tab=tco" replace />} />
        <Route path="/risks" element={<Navigate to="/insights?tab=risks" replace />} />
        <Route path="/assistant" element={<Navigate to="/insights?tab=assistant" replace />} />

        <Route path="*" element={withSuspense(NotFoundPage)} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
