import React from 'react';
import { Menu, Plus, RotateCcw } from 'lucide-react';
import { AppView } from './Sidebar';

interface HeaderProps {
  currentView: AppView;
  activeIncidentsCount: number;
  hindsightConnected: boolean;
  onOpenCreate: () => void;
  onReset: () => void;
  onOpenMobileNav: () => void;
}

const VIEW_LABELS: Record<AppView, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Overview',
    subtitle: 'System health summary, fix speed trends, and weekly lessons',
  },
  incidents: {
    title: 'Incidents',
    subtitle: 'Search, filter, and manage all active and resolved problems',
  },
  incident: {
    title: 'Incident Investigation',
    subtitle: 'Similar past incidents, likely causes, and approval steps',
  },
  memory: {
    title: 'Past Incident Knowledge',
    subtitle: 'Search saved problems, root causes, and verified fixes',
  },
  learning: {
    title: 'How It Learns',
    subtitle: 'See how resolved incidents speed up future investigations',
  },
  simulator: {
    title: 'Sample Problems',
    subtitle: 'Launch realistic test scenarios to see SmaranAI in action',
  },
  alerts: {
    title: 'Automatic Alerts',
    subtitle: 'Connect external monitoring tools and send test webhook alerts',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage your profile, connected services, and workspace data',
  },
};

export const Header: React.FC<HeaderProps> = ({
  currentView,
  activeIncidentsCount,
  hindsightConnected,
  onOpenCreate,
  onReset,
  onOpenMobileNav,
}) => {
  const meta = VIEW_LABELS[currentView] || VIEW_LABELS.dashboard;

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[70px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {meta.title}
              </span>
              {activeIncidentsCount > 0 && (currentView === 'dashboard' || currentView === 'incidents') && (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  {activeIncidentsCount} open
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 hidden md:block truncate">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            className={`hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-medium border ${
              hindsightConnected
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                hindsightConnected ? 'bg-teal-600' : 'bg-blue-600'
              }`}
            />
            <span>{hindsightConnected ? 'Hindsight Cloud Connected' : 'Local Memory Mode'}</span>
          </span>

          <button
            type="button"
            onClick={onReset}
            title="Reset sample data"
            className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Report Problem</span>
          </button>
        </div>
      </div>
    </header>
  );
};
