import { lazy, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import KeepAlivePages from '../components/KeepAlivePages';
import AdminPricing from './admin/AdminPricing';
import api from '../api/axios';
import './Dashboard.css';

// Pages other than the Dashboard are separate downloads; they are fetched in the background
// a moment after the dashboard opens, so clicking them is instant.
const load = {
 products: () => import('./admin/AdminProducts'),
 history: () => import('./admin/AdminHistory'),
 users: () => import('./admin/AdminUsers'),
 queries: () => import('./admin/AdminQueries'),
 compare: () => import('./PriceCompare'),
};
const AdminProducts = lazy(load.products);
const AdminHistory = lazy(load.history);
const AdminUsers = lazy(load.users);
const AdminQueries = lazy(load.queries);
const PriceCompare = lazy(load.compare);

const links = [
 { to: '/admin', label: 'Dashboard', icon: '' },
 { to: '/admin/products', label: 'Manage Products', icon: '' },
 { to: '/admin/history', label: 'Price History', icon: '' },
 { to: '/admin/compare', label: 'Compare Prices', icon: '' },
 { to: '/admin/queries', label: 'Queries', icon: '' },
 { to: '/admin/users', label: 'Create / Manage IDs', icon: '' },
];

const pages = [
 { key: 'dashboard', path: '', el: <AdminPricing /> },
 { key: 'products', path: 'products', el: <AdminProducts /> },
 { key: 'history', path: 'history', el: <AdminHistory /> },
 { key: 'compare', path: 'compare', el: <PriceCompare adminMode /> },
 { key: 'queries', path: 'queries', el: <AdminQueries /> },
 { key: 'users', path: 'users', el: <AdminUsers /> },
];

export default function AdminDashboard() {
 // warm up the lists other pages need
 useEffect(() => { const t = setTimeout(() => api.prefetch(['/products', '/products/groups']), 1200); return () => clearTimeout(t); }, []);
 return (
 <div className="dashboard-layout">
 <Sidebar links={links} />
 <main className="dashboard-main">
  <KeepAlivePages base="/admin" pages={pages} fallbackTo="/admin" preload={Object.values(load)} />
 </main>
 </div>
 );
}
