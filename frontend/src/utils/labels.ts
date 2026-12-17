import { IncidentStatus, Severity } from '../types';

export const SEVERITY_META: Record<
  Severity,
  { label: string; description: string; badgeClass: string; dotClass: string }
> = {
  P1: {
    label: 'Critical',
    description: 'Users are blocked or service is down',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  P2: {
    label: 'High',
    description: 'Service is slow or partially failing',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  P3: {
    label: 'Medium',
    description: 'Minor issue with workaround',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  P4: {
    label: 'Low',
    description: 'Small visual or non-urgent issue',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
};

export const STATUS_META: Record<
  IncidentStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  triggered: {
    label: 'New',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  investigating: {
    label: 'Finding Problem',
    dotClass: 'bg-blue-600',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  identified: {
    label: 'Solution Ready',
    dotClass: 'bg-violet-600',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  mitigating: {
    label: 'Applying Fix',
    dotClass: 'bg-amber-500',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  resolved: {
    label: 'Fixed',
    dotClass: 'bg-teal-600',
    badgeClass: 'bg-teal-50 text-teal-800 border-teal-200',
  },
};

export function formatTimeAgo(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.round(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}
