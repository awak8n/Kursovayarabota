import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { DashboardPage } from './pages/DashboardPage';
import { HorsesPage } from './pages/HorsesPage';
import { JockeysPage } from './pages/JockeysPage';
import { LoginPage } from './pages/LoginPage';
import { OwnersPage } from './pages/OwnersPage';
import { RaceResultsPage } from './pages/RaceResultsPage';
import { RacesPage } from './pages/RacesPage';
import { ReportsPage } from './pages/ReportsPage';
import { UsersPage } from './pages/UsersPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="races" element={<RacesPage />} />
        <Route path="horses" element={<HorsesPage />} />
        <Route path="jockeys" element={<JockeysPage />} />
        <Route path="owners" element={<OwnersPage />} />
        <Route path="race-results" element={<RaceResultsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route
          path="users"
          element={
            <ProtectedRoute roles={['admin']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="audit-logs"
          element={
            <ProtectedRoute roles={['admin']}>
              <AuditLogsPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
