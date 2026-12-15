import { useCallback, useEffect, useState } from 'react';
import type { Route } from '../types';

const ROUTES: Route[] = ['dashboard', 'transactions', 'budgets'];

const parse = (): Route => {
  const name = window.location.hash.replace(/^#\/?/, '');
  return (ROUTES as string[]).includes(name) ? (name as Route) : 'dashboard';
};

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(parse);

  useEffect(() => {
    const onHash = () => {
      setRoute(parse());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((to: Route) => {
    window.location.hash = to === 'dashboard' ? '#/' : `#/${to}`;
  }, []);

  return { route, navigate };
}
