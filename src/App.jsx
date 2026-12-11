import { Routes, Route, Navigate } from 'react-router-dom';
import HomeMapPage from './pages/public/HomeMapPage';
import ReportPage from './pages/public/ReportPage';
import LoginPage from './pages/auth/LoginPage';
import OfficerPanel from './pages/officer/OfficerPanel';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProtectedRoute from './components/ui/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeMapPage />} />
      <Route path="/lapor" element={<ReportPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/petugas" element={<ProtectedRoute role="petugas"><OfficerPanel /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
