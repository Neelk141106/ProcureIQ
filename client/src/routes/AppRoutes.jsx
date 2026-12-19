import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import AnalysisPage from '../pages/AnalysisPage.jsx';
import ComparisonPage from '../pages/ComparisonPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import InsightsPage from '../pages/InsightsPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import ReportsPage from '../pages/ReportsPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import SimulatorPage from '../pages/SimulatorPage.jsx';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/comparison" element={<ComparisonPage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/simulator" element={<SimulatorPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />

        {/* Backwards-compatible redirects for Phase 2 routes */}
        <Route path="/upload" element={<Navigate to="/analysis?tab=upload" replace />} />
        <Route path="/extraction" element={<Navigate to="/analysis?tab=extract" replace />} />
        <Route path="/tco" element={<Navigate to="/comparison?tab=tco" replace />} />
        <Route path="/risks" element={<Navigate to="/insights?tab=risks" replace />} />
        <Route path="/assistant" element={<Navigate to="/insights?tab=assistant" replace />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
