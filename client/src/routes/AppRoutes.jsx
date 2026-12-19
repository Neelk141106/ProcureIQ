import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout.jsx';
import AssistantPage from '../pages/AssistantPage.jsx';
import ComparisonPage from '../pages/ComparisonPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import ExtractionPage from '../pages/ExtractionPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import ReportsPage from '../pages/ReportsPage.jsx';
import RisksPage from '../pages/RisksPage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import SimulatorPage from '../pages/SimulatorPage.jsx';
import TcoPage from '../pages/TcoPage.jsx';
import UploadPage from '../pages/UploadPage.jsx';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/extraction" element={<ExtractionPage />} />
        <Route path="/comparison" element={<ComparisonPage />} />
        <Route path="/tco" element={<TcoPage />} />
        <Route path="/risks" element={<RisksPage />} />
        <Route path="/simulator" element={<SimulatorPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
