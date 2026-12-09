import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('khoroch_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (typeof window !== 'undefined' && error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('khoroch_token');
      localStorage.removeItem('khoroch_user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error.response?.data || error.message);
  },
);

// GET cache: pages revisit instantly from memory.
// - Entries are kept fresh in the background (every 20s while the tab is visible and on window focus),
//   so what you see is at most ~20s old even on the first revisit after a long time.
// - Any write (POST/PATCH/PUT/DELETE) or logout clears everything, so lists never show stale data after a change.
// - Entries nobody has read for 2 minutes are dropped, so refreshing never fans out.
// shortcut: polling, not push; upgrade to SWR/React Query or server events if pages need live updates.
const TTL = 60_000;
const REFRESH_EVERY = 20_000;
const FORGET_AFTER = 120_000;
type Entry = { at: number; used: number; data: Promise<any>; url: string; config?: any };
const cache = new Map<string, Entry>();
export const clearApiCache = () => cache.clear();

const rawGet = api.get.bind(api);
api.get = ((url: string, config?: any) => {
  const key = url + JSON.stringify(config?.params ?? '');
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) { hit.used = Date.now(); return hit.data; }
  const data = rawGet(url, config).catch((e) => (cache.delete(key), Promise.reject(e)));
  cache.set(key, { at: Date.now(), used: Date.now(), data, url, config });
  return data;
}) as typeof api.get;

for (const m of ['post', 'put', 'patch', 'delete'] as const) {
  const raw = api[m].bind(api) as (...a: any[]) => Promise<any>;
  (api as any)[m] = (...a: any[]) => { cache.clear(); return raw(...a).finally(() => cache.clear()); };
}

// Swap in fresh data only once it has arrived, so a page never flashes empty while refreshing.
const refreshStale = () => {
  if (typeof document === 'undefined' || document.visibilityState !== 'visible' || !localStorage.getItem('khoroch_token')) return;
  const now = Date.now();
  cache.forEach((e, key) => {
    if (now - e.used > FORGET_AFTER) return void cache.delete(key);
    if (now - e.at < REFRESH_EVERY) return;
    e.at = now; // claim the slot so overlapping ticks don't double-fetch
    rawGet(e.url, e.config).then((fresh) => { if (cache.get(key) === e) e.data = Promise.resolve(fresh); }, () => {});
  });
};
if (typeof window !== 'undefined') {
  setInterval(refreshStale, REFRESH_EVERY);
  window.addEventListener('focus', refreshStale);
}

// Load each page's first screen into the cache right after sign-in, so even the first visit to a tab is instant.
// The requests mirror each page's default state; a mismatch only costs one normal fetch.
export const warmApi = () => {
  const day = (back: number) => new Date(Date.now() - back * 864e5).toISOString().split('T')[0];
  const month = new Date().toISOString().slice(0, 7);
  [
    ['/analytics/dashboard'], ['/analytics/trends?period=monthly'], [`/analytics/trends?period=daily&startDate=${day(6)}`],
    [`/expenses?startDate=${day(7)}&limit=1`], ['/expenses?page=1&limit=5'], ['/expenses?limit=1'],
    ['/categories'], ['/payment-methods'],
    ['/bills', { params: { month } }], ['/subscriptions', { params: { month } }],
    ['/loans'], ['/loans/summary'],
    ['/analytics/breakdown?groupBy=category'], ['/analytics/breakdown?groupBy=payment_method'],
  ].forEach(([url, config]: any) => api.get(url, config).catch(() => {}));
};
