import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api from './api/axios';
import { SSO_PASS, OPEN_BOARD } from './utils/sso';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

// Standard auth guard
const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  const { user, commitUser } = useAuth();
  // Opened from the Lok CRM with a sign-in pass: log in automatically, then show the board
  const [ssoBusy, setSsoBusy] = useState(!!SSO_PASS);
  useEffect(() => {
    if (!SSO_PASS) return;
    api.post('/auth/sso', { pass: SSO_PASS })
      .then(({ data }) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        commitUser(data.user);
      })
      .catch(() => { /* the normal login page is shown */ })
      .finally(() => {
        // remove the pass from the address bar, keep only the board choice
        try { window.history.replaceState(null, '', window.location.pathname + window.location.search + (OPEN_BOARD ? '#board=' + OPEN_BOARD : '')); } catch { /* ignore */ }
        setSsoBusy(false);
      });
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (ssoBusy) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontFamily: 'sans-serif' }}>Signing in...</div>;

  const home = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to={home} /> : <LoginPage />} />
        <Route path="/admin/*" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="/dashboard/*" element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
