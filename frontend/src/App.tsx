import React, { useState, useEffect } from 'react';
import { Sidebar, AppView } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { IncidentDetail } from './components/IncidentDetail';
import { LearningLoopView } from './components/LearningLoopView';
import { MemoryExplorer } from './components/MemoryExplorer';
import { SimulationLauncher } from './components/SimulationLauncher';
import { SettingsView } from './components/SettingsView';
import { CreateIncidentModal } from './components/CreateIncidentModal';
import { LoginPage, UserProfile } from './components/LoginPage';
import { Incident, DashboardStats, LlmStatus } from './types';
import { api } from './api/client';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('opsmemory_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [hindsightConnected, setHindsightConnected] = useState(false);
  const [hindsightModeLabel, setHindsightModeLabel] = useState('Local Active Mirror');
  const [hindsightBankId, setHindsightBankId] = useState('opsmemory-production');
  const [llmStatus, setLlmStatus] = useState<LlmStatus>({
    provider: 'Groq',
    model: 'openai/gpt-oss-120b',
    groqConfigured: false,
    mode: 'offline_fallback',
  });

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
      loadData();
      const interval = setInterval(loadData, 15000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const handleAuthSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('opsmemory_user', JSON.stringify(user));
    } catch (e) {
      console.error('Failed to save user session', e);
    }
    setCurrentView('dashboard');
    loadData();
  };

  const handleUpdateUser = (updated: UserProfile) => {
    setCurrentUser(updated);
    try {
      localStorage.setItem('opsmemory_user', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to persist updated profile', e);
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('opsmemory_user');
    } catch (e) {
      console.error('Failed to clear user session', e);
    }
  };

  const handleSelectIncident = (id: string) => {
    setSelectedIncidentId(id);
    setCurrentView('incident');
  };

  const handleIncidentCreated = (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
    setSelectedIncidentId(incident.id);
    setCurrentView('incident');
    loadData();
  };

  const handleIncidentUpdated = (updated: Incident) => {
    setIncidents(prev => prev.map(inc => (inc.id === updated.id ? updated : inc)));
    loadData();
  };

  const handleScenarioLaunched = async (incident: Incident) => {
    setIncidents(prev => [incident, ...prev]);
    setSelectedIncidentId(incident.id);
    setCurrentView('incident');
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
      setCurrentView('dashboard');
      setSelectedIncidentId(null);
    }
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={handleAuthSuccess} />;
  }

  const selectedIncident = incidents.find(i => i.id === selectedIncidentId) || incidents[0];
  const activeCount = incidents.filter(i => i.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-slate-900 flex selection:bg-blue-100 selection:text-blue-900">
      {/* Deep Navy Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={setCurrentView}
        activeIncidentsCount={activeCount}
        hindsightConnected={hindsightConnected}
        hindsightModeLabel={hindsightModeLabel}
        llmStatus={llmStatus}
        currentUser={currentUser}
        onSignOut={handleSignOut}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Right Workspace Column */}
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
              onOpenCreate={() => setIsCreateModalOpen(true)}
              onOpenSimulator={() => setCurrentView('simulator')}
            />
          )}

          {currentView === 'incident' && selectedIncident && (
            <IncidentDetail
              incident={selectedIncident}
              onBack={() => setCurrentView('dashboard')}
              onIncidentUpdated={handleIncidentUpdated}
              onOpenExplorer={() => setCurrentView('memory')}
              currentUser={currentUser}
            />
          )}

          {currentView === 'learning' && (
            <LearningLoopView onNavigate={tab => setCurrentView(tab)} />
          )}

          {currentView === 'memory' && <MemoryExplorer />}

          {currentView === 'simulator' && (
            <SimulationLauncher onScenarioLaunched={handleScenarioLaunched} />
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

        <footer className="bg-white border-t border-slate-200/80 py-3.5 mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            <span>OpsMemory AI — Smart Incident Tracking &amp; Learning</span>
            <span>
              Knowledge Engine: <strong className="font-medium text-[#0F1B33]">{hindsightModeLabel}</strong>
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
