import { ArrowLeftRight, LayoutDashboard, Target, type LucideIcon } from 'lucide-react';
import type { Route } from '../../types';

export const NAV: { route: Route; label: string; icon: LucideIcon }[] = [
  { route: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { route: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { route: 'budgets', label: 'Budgets', icon: Target },
];

export const routeHref = (route: Route) => (route === 'dashboard' ? '#/' : `#/${route}`);
