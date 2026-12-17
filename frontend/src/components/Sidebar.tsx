import React from 'react';
import {
  Brain,
  LayoutDashboard,
  BookOpen,
  Sparkles,
  FlaskConical,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { UserProfile } from './LoginPage';
import { LlmStatus } from '../types';

export type AppView =
  | 'dashboard'
  | 'incident'
  | 'learning'
  | 'memory'
  | 'simulator'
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
    accent?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
      badge: activeIncidentsCount > 0 ? activeIncidentsCount : undefined,
    },
    {
      id: 'memory',
      label: 'Past Knowledge',
      icon: <BookOpen className="w-4 h-4" />,
      accent: 'text-violet-300',
    },
    {
      id: 'learning',
      label: 'How It Learns',
      icon: <Sparkles className="w-4 h-4" />,
      accent: 'text-teal-300',
    },
  ];

  const operationsItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'simulator',
      label: 'Test & Alerts',
      icon: <FlaskConical className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F1B33] text-slate-200 select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white shadow-sm">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <span className="text-sm font-semibold text-white block leading-tight tracking-tight">
              OpsMemory AI
            </span>
            <span className="text-[11px] text-slate-400 block">
              Incident Intelligence
            </span>
          </div>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Workspace
          </p>
          <div className="space-y-1">
            {workspaceItems.map(item => {
              const isActive =
                currentView === item.id ||
                (currentView === 'incident' && item.id === 'dashboard');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-white' : item.accent || 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Tools &amp; Configuration
          </p>
          <div className="space-y-1">
            {operationsItems.map(item => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live System Connection Status */}
        <div className="mx-1 rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Knowledge Bank</span>
            <span className="inline-flex items-center gap-1.5 text-teal-300 font-medium">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  hindsightConnected ? 'bg-teal-400' : 'bg-blue-400'
                }`}
              />
              {hindsightConnected ? 'Cloud Live' : 'Local Mode'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 truncate" title={hindsightModeLabel}>
            {hindsightModeLabel}
          </p>
          <div className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span>AI Reasoning</span>
            <span className="text-slate-200 font-medium">
              {llmStatus.groqConfigured ? llmStatus.provider : 'Fallback Engine'}
            </span>
          </div>
        </div>
      </div>

      {/* User Footer */}
      {currentUser && (
        <div className="p-3 border-t border-white/10 shrink-0">
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-400/40 text-blue-100 flex items-center justify-center font-semibold text-xs shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-white truncate">{currentUser.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{currentUser.role}</p>
              </div>
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-rose-300 hover:bg-white/10 rounded-md transition-colors shrink-0"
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
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
