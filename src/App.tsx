import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ToastBar } from './components/ToastBar';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { CareerPathwaysPage } from './pages/CareerPathwaysPage';
import { CurriculumPage } from './pages/CurriculumPage';
import { DataSourcesPage } from './pages/DataSourcesPage';
import { EmployerValidationPage } from './pages/EmployerValidationPage';
import { IndustryPage } from './pages/IndustryPage';
import { LandingPage } from './pages/LandingPage';
import { OverviewPage } from './pages/OverviewPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { SkillGapPage } from './pages/SkillGapPage';
import { WorkforcePlanningPage } from './pages/WorkforcePlanningPage';

export default function App() {
  return (
    <WorkspaceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/workspace" element={<AppShell />}>
            <Route index element={<OverviewPage />} />
            <Route path="curriculum" element={<CurriculumPage />} />
            <Route path="industry" element={<IndustryPage />} />
            <Route path="gaps" element={<SkillGapPage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            <Route path="simulator" element={<SimulatorPage />} />
            <Route path="pathways" element={<CareerPathwaysPage />} />
            <Route path="employer-validation" element={<EmployerValidationPage />} />
            <Route path="workforce" element={<WorkforcePlanningPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="sources" element={<DataSourcesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBar />
      </BrowserRouter>
    </WorkspaceProvider>
  );
}
