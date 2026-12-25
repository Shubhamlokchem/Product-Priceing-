import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import AdminPricing from './admin/AdminPricing';
// Pages other than the Dashboard load only when opened (charts etc. are big)
const AdminProducts = lazy(() => import('./admin/AdminProducts'));
const AdminHistory = lazy(() => import('./admin/AdminHistory'));
const AdminUsers = lazy(() => import('./admin/AdminUsers'));
const AdminQueries = lazy(() => import('./admin/AdminQueries'));
const PriceCompare = lazy(() => import('./PriceCompare'));
import './Dashboard.css';

const links = [
 { to: '/admin', label: 'Dashboard', icon: '' },
 { to: '/admin/products', label: 'Manage Products', icon: '' },
 { to: '/admin/history', label: 'Price History', icon: '' },
 { to: '/admin/compare', label: 'Compare Prices', icon: '' },
 { to: '/admin/queries', label: 'Queries', icon: '' },
 { to: '/admin/users', label: 'Create / Manage IDs', icon: '' },
];

export default function AdminDashboard() {
 return (
 <div className="dashboard-layout">
 <Sidebar links={links} />
 <main className="dashboard-main">
 <Suspense fallback={<div style={{ padding: 40, textAlign: 'center', color: '#64748b', fontFamily: 'sans-serif' }}>Loading…</div>}>
 <Routes>
 <Route index element={<AdminPricing />} />
 <Route path="products" element={<AdminProducts />} />
 <Route path="history" element={<AdminHistory />} />
 <Route path="compare" element={<PriceCompare adminMode />} />
 <Route path="queries" element={<AdminQueries />} />
 <Route path="users" element={<AdminUsers />} />
 <Route path="*" element={<Navigate to="/admin" replace />} />
 </Routes>
 </Suspense>
 </main>
 </div>
 );
}
