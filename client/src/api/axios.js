import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Small in-memory cache so moving between pages is instant ──────────────────
// api.getCached(url) answers from memory when the same list was fetched in the last few seconds,
// otherwise fetches it (two pages asking at once share one request). Every normal GET also refreshes
// the cache, and ANY change (POST / PUT / DELETE) empties it, so nobody sees an old price after a save.
const cache = new Map();      // url -> { at, res }
const inflight = new Map();   // url -> promise
api.getCached = (url, maxAgeMs = 30000) => {
  const c = cache.get(url);
  if (c && Date.now() - c.at < maxAgeMs) return Promise.resolve(c.res);
  if (inflight.has(url)) return inflight.get(url);
  const p = api.get(url).finally(() => inflight.delete(url));
  inflight.set(url, p);
  return p;
};
// Load lists in the background (e.g. right after the dashboard opens) so other pages open instantly
api.prefetch = (urls) => urls.forEach(u => api.getCached(u).catch(() => {}));

api.interceptors.response.use(
  (res) => {
    const method = (res.config?.method || 'get').toLowerCase();
    if (method === 'get') cache.set(res.config.url, { at: Date.now(), res });
    else cache.clear();
    return res;
  },
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
