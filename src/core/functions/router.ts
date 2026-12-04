/**
 * KaidNews has no react-router (its pages are the sidebar's items). The tasks (OEO's) use two of its hooks:
 * - useNavigate: a task's event / member link — the page is opened by its address ('/members?member=…' → «الأعضاء»)
 * - useSearchParams: '?task=ID' (a task opened from a link)
 */
import { useCallback, useEffect, useState } from 'react';

/** Opens a page by its address (SaidparController listens) */
export const NAVIGATE_EVENT = 'kn:navigate';
/** The address's ?… changed (a page opened by its address while open): read it again */
export const PARAMS_EVENT = 'kn:params';

export const useNavigate = () =>
  useCallback((to: string | number) => {
    if (typeof to === 'number') { window.history.go(to); return; }
    window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: to }));
  }, []);

export const useSearchParams = () => {
  const [params, set] = useState(() => new URLSearchParams(window.location.search));
  useEffect(() => {
    const again = () => set(new URLSearchParams(window.location.search));
    window.addEventListener(PARAMS_EVENT, again);
    return () => window.removeEventListener(PARAMS_EVENT, again);
  }, []);
  const setParams = useCallback((next: URLSearchParams | ((p: URLSearchParams) => URLSearchParams), _o?: { replace?: boolean }) => {
    void _o;
    set(prev => {
      const value = typeof next === 'function' ? next(new URLSearchParams(prev)) : next;
      const q = value.toString();
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${q ? `?${q}` : ''}`);
      return new URLSearchParams(value);
    });
  }, []);
  return [params, setParams] as const;
};
