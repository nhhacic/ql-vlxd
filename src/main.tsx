import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import './index.css';
import { Dashboard } from './pages/Dashboard';
import { DemandPage } from './pages/DemandPage';
import { ForecastPage } from './pages/ForecastPage';
import { MapPage } from './pages/MapPage';
import { ReportsPage } from './pages/ReportsPage';
import { ScenarioPage } from './pages/ScenarioPage';
import { SettingsPage } from './pages/SettingsPage';
import { SupplyPage } from './pages/SupplyPage';
import { TracePage } from './pages/TracePage';
import { StoreProvider, type PageId } from './state/store';

const PAGES: Record<PageId, ReactNode> = {
  'dieu-hanh': <Dashboard />, 'ban-do': <MapPage />, 'nguon-cung': <SupplyPage />, 'nhu-cau': <DemandPage />, 'du-bao': <ForecastPage />,
  'tinh-huong': <ScenarioPage />, 'truy-xuat': <TracePage />, 'bao-cao': <ReportsPage />, 'cai-dat': <SettingsPage />,
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            {Object.entries(PAGES).map(([id, el]) => <Route key={id} path={`/${id}`} element={el} />)}
            <Route path="*" element={<Navigate to="/dieu-hanh" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  </StrictMode>,
);
