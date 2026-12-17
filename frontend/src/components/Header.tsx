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
    subtitle: 'Active incidents, fix-time savings & weekly insights',
  },
  incident: {
    title: 'Incident Investigation',
    subtitle: 'Past knowledge matches, likely causes & guided fixes',
  },
  memory: {
    title: 'Past Incident Knowledge',
    subtitle: 'Searchable archive of resolved and failed attempts',
  },
  learning: {
    title: 'How It Learns',
    subtitle: 'Continuous learning loop across real incidents',
  },
  simulator: {
    title: 'Test & Automatic Alerts',
    subtitle: 'Guided scenarios and monitoring webhook simulation',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Profile, connected AI services & alert endpoint configuration',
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
    <header className="bg-white/95 backdrop-blur-sm border-b border-slate-200/90 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile menu button + Section indicator */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#0F1B33] truncate">
                {meta.title}
              </span>
              {activeIncidentsCount > 0 && currentView === 'dashboard' && (
                <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  {activeIncidentsCount} open
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 hidden sm:block truncate">{meta.subtitle}</p>
          </div>
        </div>

        {/* Right: Cloud Pill + Reset + Report Problem CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              hindsightConnected
                ? 'bg-teal-50 text-teal-800 border-teal-200'
                : 'bg-blue-50 text-blue-700 border-blue-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                hindsightConnected ? 'bg-teal-600' : 'bg-blue-600'
              }`}
            />
            <span>{hindsightConnected ? 'Hindsight Cloud Connected' : 'Local Memory Mode'}</span>
          </span>

          <button
            type="button"
            onClick={onReset}
            title="Reset sample data"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Problem</span>
          </button>
        </div>
      </div>
    </header>
  );
};
