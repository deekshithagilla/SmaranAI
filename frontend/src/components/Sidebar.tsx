import React from 'react';
import {
  Brain,
  LayoutDashboard,
  AlertCircle,
  BookOpen,
  Sparkles,
  FlaskConical,
  Bell,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { UserProfile } from './LoginPage';
import { LlmStatus } from '../types';

export type AppView =
  | 'dashboard'
  | 'incidents'
  | 'incident'
  | 'learning'
  | 'memory'
  | 'simulator'
  | 'alerts'
  | 'settings';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  activeIncidentsCount: number;
  hindsightConnected: boolean;
  hindsightModeLabel: string;
  llmStatus: LlmStatus;
  currentUser?: UserProfile | null;
  onSignOut?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  activeIncidentsCount,
  hindsightConnected,
  hindsightModeLabel,
  llmStatus,
  currentUser,
  onSignOut,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const workspaceItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'dashboard',
      label: 'Overview',
      icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
    },
    {
      id: 'incidents',
      label: 'Incidents',
      icon: <AlertCircle className="w-[18px] h-[18px]" />,
      badge: activeIncidentsCount > 0 ? activeIncidentsCount : undefined,
    },
    {
      id: 'memory',
      label: 'Past Knowledge',
      icon: <BookOpen className="w-[18px] h-[18px]" />,
    },
    {
      id: 'learning',
      label: 'How It Learns',
      icon: <Sparkles className="w-[18px] h-[18px]" />,
    },
  ];

  const toolsItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'simulator',
      label: 'Sample Problems',
      icon: <FlaskConical className="w-[18px] h-[18px]" />,
    },
    {
      id: 'alerts',
      label: 'Automatic Alerts',
      icon: <Bell className="w-[18px] h-[18px]" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-[18px] h-[18px]" />,
    },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    if (onCloseMobile) onCloseMobile();
  };

  const renderNavItem = (item: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }) => {
    const isActive =
      currentView === item.id ||
      (currentView === 'incident' && item.id === 'incidents');

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNav(item.id)}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[15px] font-medium transition-colors ${
          isActive
            ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/70'
            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
        }`}
      >
        <span className="flex items-center gap-3">
          <span className={isActive ? 'text-blue-600' : 'text-slate-500'}>
            {item.icon}
          </span>
          <span>{item.label}</span>
        </span>
        {item.badge !== undefined && (
          <span
            className={`px-2 py-0.5 text-xs font-semibold rounded-full tabular-nums ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'bg-rose-100 text-rose-700'
            }`}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-200 select-none">
      {/* Brand Header */}
      <div className="h-[70px] px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-xs">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <span className="text-base font-bold text-slate-900 block leading-tight tracking-tight">
              SmaranAI
            </span>
            <span className="text-xs text-slate-500 block">
              Incident Learning Platform
            </span>
          </div>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        <div>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Pages
          </p>
          <div className="space-y-1">{workspaceItems.map(renderNavItem)}</div>
        </div>

        <div>
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Testing &amp; Setup
          </p>
          <div className="space-y-1">{toolsItems.map(renderNavItem)}</div>
        </div>

        {/* Light System Status Summary */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Knowledge Bank</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                hindsightConnected ? 'text-teal-700' : 'text-blue-700'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  hindsightConnected ? 'bg-teal-500' : 'bg-blue-500'
                }`}
              />
              {hindsightConnected ? 'Cloud Live' : 'Local Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-600 truncate" title={hindsightModeLabel}>
            {hindsightModeLabel}
          </p>
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>AI Reasoning</span>
            <span className="text-slate-800 font-semibold">
              {llmStatus.groqConfigured ? llmStatus.provider : 'Rule Engine'}
            </span>
          </div>
        </div>
      </div>

      {/* User Footer */}
      {currentUser && (
        <div className="p-3.5 border-t border-slate-200 shrink-0 bg-slate-50/60">
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-200 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-500 truncate">{currentUser.role}</p>
              </div>
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                title="Sign Out"
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
