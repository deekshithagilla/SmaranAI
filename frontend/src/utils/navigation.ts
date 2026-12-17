import { AppView } from '../components/Sidebar';

export interface ParsedRoute {
  view: AppView;
  incidentId?: string;
  authMode?: 'login' | 'signup';
}

const VIEW_PATHS: Record<AppView, string> = {
  dashboard: '/overview',
  incidents: '/incidents',
  incident: '/incidents',
  memory: '/knowledge',
  learning: '/how-it-learns',
  simulator: '/simulations',
  alerts: '/alerts',
  settings: '/settings',
};

export function parseLocationPath(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/login') {
    return { view: 'dashboard', authMode: 'login' };
  }
  if (clean === '/signup') {
    return { view: 'dashboard', authMode: 'signup' };
  }
  if (clean === '/' || clean === '/overview') {
    return { view: 'dashboard' };
  }
  if (clean === '/incidents') {
    return { view: 'incidents' };
  }
  if (clean.startsWith('/incidents/')) {
    const id = decodeURIComponent(clean.slice('/incidents/'.length));
    if (id) return { view: 'incident', incidentId: id };
    return { view: 'incidents' };
  }
  if (clean === '/knowledge' || clean === '/memory') {
    return { view: 'memory' };
  }
  if (clean === '/how-it-learns' || clean === '/learning') {
    return { view: 'learning' };
  }
  if (clean === '/simulations') {
    return { view: 'simulator' };
  }
  if (clean === '/alerts') {
    return { view: 'alerts' };
  }
  if (clean === '/settings') {
    return { view: 'settings' };
  }

  return { view: 'dashboard' };
}

export function buildPathForView(view: AppView, incidentId?: string | null): string {
  if (view === 'incident' && incidentId) {
    return `/incidents/${encodeURIComponent(incidentId)}`;
  }
  return VIEW_PATHS[view] || '/overview';
}

export function navigateToPath(path: string, replace = false): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname === path) return;
  if (replace) {
    window.history.replaceState({}, '', path);
  } else {
    window.history.pushState({}, '', path);
  }
}
