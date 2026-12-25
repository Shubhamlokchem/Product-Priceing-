import { Suspense, useEffect, useRef, useState } from 'react';
import { useLocation, Navigate } from 'react-router-dom';

const LOADING = <div style={{ padding: 40, textAlign: 'center', color: '#64748b', fontFamily: 'sans-serif' }}>Loading…</div>;

// Keeps every page you have opened alive in the background (hidden), so switching back is instant:
// no reload, no spinner, and filters, search, open groups and scroll position are exactly as you left them.
// pages: [{ key, path ('' = the base page), el }]   base: '/admin' or '/dashboard'
export default function KeepAlivePages({ base, pages, fallbackTo, preload = [] }) {
 const { pathname } = useLocation();
 const rest = pathname.slice(base.length).replace(/^\/+|\/+$/g, '');
 const active = pages.find(p => p.path === rest);
 const [visited, setVisited] = useState(() => new Set(active ? [active.key] : []));
 const scrollOf = useRef({});
 const lastKey = useRef(active?.key);

 useEffect(() => {
  if (!active) return;
  setVisited(v => (v.has(active.key) ? v : new Set(v).add(active.key)));
  // remember where the last page was scrolled to, and put this page back where it was
  if (lastKey.current && lastKey.current !== active.key) scrollOf.current[lastKey.current] = window.scrollY;
  lastKey.current = active.key;
  const y = scrollOf.current[active.key] || 0;
  requestAnimationFrame(() => window.scrollTo(0, y));
  window.dispatchEvent(new CustomEvent('lok:page-shown', { detail: active.key }));
 }, [active?.key]); // eslint-disable-line react-hooks/exhaustive-deps

 // A moment after opening, download the other pages' code in the background so their first open is instant too
 useEffect(() => {
  const t = setTimeout(() => preload.forEach(fn => { try { fn(); } catch { /* ignore */ } }), 1500);
  return () => clearTimeout(t);
 }, []); // eslint-disable-line react-hooks/exhaustive-deps

 if (!active) return <Navigate to={fallbackTo} replace />;
 return pages.filter(p => p.key === active.key || visited.has(p.key)).map(p => (
  <div key={p.key} style={{ display: p.key === active.key ? 'block' : 'none' }}>
   <Suspense fallback={LOADING}>{p.el}</Suspense>
  </div>
 ));
}
