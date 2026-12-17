import React, { useState, useEffect } from 'react';
import { Sidebar, AppView } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { IncidentsPage } from './components/IncidentsPage';
import { IncidentDetail } from './components/IncidentDetail';
import { LearningLoopView } from './components/LearningLoopView';
import { MemoryExplorer } from './components/MemoryExplorer';
import { SimulationLauncher } from './components/SimulationLauncher';
import { AlertsPage } from './components/AlertsPage';
import { SettingsView } from './components/SettingsView';
import { CreateIncidentModal } from './components/CreateIncidentModal';
import { LoginPage, UserProfile } from './components/LoginPage';
import { Incident, DashboardStats, LlmStatus } from './types';
import { api } from './api/client';
import {
  parseLocationPath,
  buildPathForView,
  navigateToPath,
} from './utils/navigation';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('smaranai_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const initialRoute = parseLocationPath(
    typeof window !== 'undefined' ? window.location.pathname : '/overview'
  );

  const [authMode, setAuthMode] = useState<'login' | 'signup'>(
    initialRoute.authMode || 'login'
  );
  const [currentView, setCurrentView] = useState<AppView>(initialRoute.view);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(
    initialRoute.incidentId || null
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [hindsightConnected, setHindsightConnected] = useState(false);
  const [hindsightModeLabel, setHindsightModeLabel] = useState('Local Active Mirror');
  const [hindsightBankId, setHindsightBankId] = useState('smaranai-production');
  const [llmStatus, setLlmStatus] = useState<LlmStatus>({
    provider: 'Groq',
    model: 'openai/gpt-oss-120b',
    groqConfigured: false,
    mode: 'offline_fallback',
  });

  const goToView = (view: AppView, incidentId?: string | null) => {
    setCurrentView(view);
    if (incidentId !== undefined) {
      setSelectedIncidentId(incidentId);
    }
    navigateToPath(buildPathForView(view, incidentId ?? selectedIncidentId));
  };

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocationPath(window.location.pathname);
      if (parsed.authMode) {
        setAuthMode(parsed.authMode);
      }
      setCurrentView(parsed.view);
      setSelectedIncidentId(parsed.incidentId || null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadData = async () => {
    try {
      const [incidentList, dashboardStats, health] = await Promise.all([
        api.getIncidents(),
        api.getStats(),
        api.getHealth(),
      ]);
      setIncidents(incidentList);
      setStats(dashboardStats);
      if (health?.hindsight) {
        const live = Boolean(health.hindsight.isLiveDaemon);
        setHindsightConnected(live);
        setHindsightModeLabel(
          health.hindsight.modeLabel ||
            (live
              ? health.hindsight.isCloud
                ? 'Live Hindsight Cloud'
                : 'Live Hindsight Server'
              : 'Local Active Mirror')
        );
        if (health.hindsight.bankId) setHindsightBankId(health.hindsight.bankId);
      }
      if (health?.llm) {
        setLlmStatus(health.llm);
      }
    } catch (err) {
      console.error('Failed to load initial application state', err);
    }
  };

  useEffect(() => {
    if (currentUser) {
      if (
        window.location.pathname === '/' ||
        window.location.pathname === '/login' ||
        window.location.pathname === '/signup'
      ) {
        navigateToPath('/overview', true);
        setCurrentView('dashboard');
      }
      loadData();
      const interval = setInterval(loadData, 15000);
      return () => clearInterval(interval);
    } else if (
      window.location.pathname !== '/login' &&
      window.location.pathname !== '/signup'
    ) {
      navigateToPath('/login', true);
    }
  }, [currentUser]);

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('smaranai_user', JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user session', e);
    }
    goToView('dashboard', null);
    loadData();
  };

  const handleUpdateUser = (updated: UserProfile) => {
    setCurrentUser(updated);
    try {
      localStorage.setItem('smaranai_user', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to persist updated profile', e);
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('smaranai_user');
    } catch (e) {
      console.error('Failed to clear user session', e);
    }
    setAuthMode('login');
    navigateToPath('/login');
  };

  const handleSelectIncident = (id: string) => {
    goToView('incident', id);
  };

  const handleIncidentCreated = (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
    goToView('incident', incident.id);
    loadData();
  };

  const handleIncidentUpdated = (updated: Incident) => {
    setIncidents(prev => prev.map(inc => (inc.id === updated.id ? updated : inc)));
    loadData();
  };

  const handleScenarioLaunched = async (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
    goToView('incident', incident.id);
    if (incident.diagnosisCandidates && incident.diagnosisCandidates.length > 0) {
      loadData();
      return;
    }
    try {
      const investigated = await api.investigateIncident(incident.id);
      handleIncidentUpdated(investigated);
    } catch (err) {
      console.error('Auto-investigation after scenario launch error:', err);
    }
  };

  const handleResetData = async () => {
    if (window.confirm('Reset all sample incidents and memories back to initial defaults?')) {
      await api.resetData();
      await loadData();
      goToView('dashboard', null);
    }
  };

  if (!currentUser) {
    return (
      <LoginPage
        initialMode={authMode}
        onModeChange={mode => {
          setAuthMode(mode);
          navigateToPath(mode === 'signup' ? '/signup' : '/login');
        }}
        onLoginSuccess={handleAuthSuccess}
      />
    );
  }

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId) || incidents[0];
  const activeCount = incidents.filter(i => i.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex selection:bg-blue-100 selection:text-blue-900">
      <Sidebar
        currentView={currentView}
        onNavigate={view => goToView(view)}
        activeIncidentsCount={activeCount}
        hindsightConnected={hindsightConnected}
        hindsightModeLabel={hindsightModeLabel}
        llmStatus={llmStatus}
        currentUser={currentUser}
        onSignOut={handleSignOut}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          currentView={currentView}
          activeIncidentsCount={activeCount}
          hindsightConnected={hindsightConnected}
          onOpenCreate={() => setIsCreateModalOpen(true)}
          onReset={handleResetData}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
          {currentView === 'dashboard' && (
            <Dashboard
              incidents={incidents}
              stats={stats}
              currentUser={currentUser}
              onSelectIncident={handleSelectIncident}
              onOpenIncidents={() => goToView('incidents')}
              onOpenSimulator={() => goToView('simulator')}
            />
          )}

          {currentView === 'incidents' && (
            <IncidentsPage
              incidents={incidents}
              onSelectIncident={handleSelectIncident}
              onOpenCreate={() => setIsCreateModalOpen(true)}
            />
          )}

          {currentView === 'incident' && selectedIncident && (
            <IncidentDetail
              incident={selectedIncident}
              onBack={() => goToView('incidents')}
              onIncidentUpdated={handleIncidentUpdated}
              onOpenExplorer={() => goToView('memory')}
              currentUser={currentUser}
            />
          )}

          {currentView === 'learning' && (
            <LearningLoopView onNavigate={tab => goToView(tab)} />
          )}

          {currentView === 'memory' && (
            <MemoryExplorer
              onSelectIncidentId={handleSelectIncident}
              existingIncidentIds={incidents.map(i => i.id)}
            />
          )}

          {currentView === 'simulator' && (
            <SimulationLauncher onScenarioLaunched={handleScenarioLaunched} />
          )}

          {currentView === 'alerts' && (
            <AlertsPage onIncidentTriggered={handleScenarioLaunched} />
          )}

          {currentView === 'settings' && (
            <SettingsView
              currentUser={currentUser}
              onUpdateUser={handleUpdateUser}
              hindsightConnected={hindsightConnected}
              hindsightModeLabel={hindsightModeLabel}
              hindsightBankId={hindsightBankId}
              llmStatus={llmStatus}
              onReset={handleResetData}
            />
          )}
        </main>

        <footer className="bg-white border-t border-slate-200 py-4 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500 gap-2">
            <span>SmaranAI — Incident Learning &amp; Response</span>
            <span>
              Knowledge Engine: <strong className="font-semibold text-slate-800">{hindsightModeLabel}</strong>
            </span>
          </div>
        </footer>
      </div>

      <CreateIncidentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleIncidentCreated}
      />
    </div>
  );
};
