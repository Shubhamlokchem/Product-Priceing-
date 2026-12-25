import { useEffect, lazy } from 'react';
import KeepAlivePages from '../components/KeepAlivePages';
import Sidebar from '../components/Sidebar';
import AdminPricing from './admin/AdminPricing';
import { useAuth } from '../context/AuthContext';
import { pagesOf } from '../utils/pages';
import api from '../api/axios';
import './Dashboard.css';
// Pages other than the Dashboard are separate downloads, fetched in the background after opening
const load = {
 products: () => import('./admin/AdminProducts'),
 history: () => import('./admin/AdminHistory'),
 queries: () => import('./admin/AdminQueries'),
 compare: () => import('./PriceCompare'),
};
const AdminProducts = lazy(load.products);
const AdminHistory = lazy(load.history);
const AdminQueries = lazy(load.queries);
const PriceCompare = lazy(load.compare);

// User panel: shows only the pages the admin ticked for this account on Create / Manage IDs.
// Create / Manage IDs itself is never available to users.
const ALL = [
 { key: 'dashboard', to: '/dashboard', path: null, label: 'Dashboard', el: <AdminPricing /> },
 { key: 'products', to: '/dashboard/products', path: 'products', label: 'Manage Products', el: <AdminProducts /> },
 { key: 'history', to: '/dashboard/history', path: 'history', label: 'Price History', el: <AdminHistory /> },
 { key: 'compare', to: '/dashboard/compare', path: 'compare', label: 'Compare Prices', el: <PriceCompare /> },
 { key: 'queries', to: '/dashboard/queries', path: 'queries', label: 'Queries', el: <AdminQueries /> },
];

export default function UserDashboard() {
 const { user, commitUser } = useAuth();

 // Refresh page access from the server, so changes by the admin apply without logging out
 useEffect(() => {
  api.get('/auth/me').then(({ data }) => {
   const cur = JSON.parse(localStorage.getItem('user') || 'null');
   if (JSON.stringify(cur?.pages ?? null) !== JSON.stringify(data.user.pages ?? null) || cur?.role !== data.user.role) {
    localStorage.setItem('user', JSON.stringify(data.user));
    commitUser(data.user);
   }
  }).catch(() => {});
 }, []);
 // warm up the lists other pages need
 useEffect(() => { const t = setTimeout(() => api.prefetch(['/products', '/products/groups']), 1200); return () => clearTimeout(t); }, []);

 const allowed = pagesOf(user);
 const pages = ALL.filter(p => allowed.includes(p.key));
 const links = pages.map(({ to, label }) => ({ to, label, icon: '' }));
 const home = pages[0];

 return (
 <div className="dashboard-layout">
 <Sidebar links={links} />
 <main className="dashboard-main">
 {!home ? (
  <div className="card" style={{ marginTop: 40, textAlign: 'center', color: '#64748b' }}>
   No pages have been given to your account yet. Please contact the admin.
  </div>
 ) : (
 <KeepAlivePages base="/dashboard" fallbackTo={home.to}
  pages={pages.map(p => ({ key: p.key, path: p.path || '', el: p.el }))}
  preload={pages.map(p => load[p.key]).filter(Boolean)} />
 )}
 </main>
 </div>
 );
}
