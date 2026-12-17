import React, { useEffect, useState } from 'react';
import { Incident, SimulationScenario, WebhookAlertPayload } from '../types';
import { api } from '../api/client';
import {
  Play,
  Bell,
  CheckCircle2,
  History,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Info,
  FlaskConical,
} from 'lucide-react';

interface SimulationLauncherProps {
  onScenarioLaunched: (incident: Incident) => void;
}

interface AlertPreset {
  id: string;
  sourceLabel: string;
  badgeClass: string;
  title: string;
  plainDescription: string;
  payload: WebhookAlertPayload;
}

const ALERT_PRESETS: AlertPreset[] = [
  {
    id: 'wh-pagerduty-pool',
    sourceLabel: 'PagerDuty Alert',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    title: 'Checkout API returning 502 errors',
    plainDescription:
      'Simulates an automatic alert when checkout customers experience slow responses and database connection saturation.',
    payload: {
      alertSource: 'PagerDuty',
      service: 'checkout-api',
      severity: 'P1',
      title: 'High error rate and slow checkout responses',
      errorSignature: 'Timeout acquiring database connection after 5000ms (98% connections used)',
      deploymentVersion: 'v3.2.0',
      recentCommitHash: '7a9e41d',
      metricsSnapshot: {
        latencyMs: 4950,
        errorRate: 15.8,
        cpuPercent: 74,
        memoryPercent: 68,
        dbConnectionsPercent: 98,
      },
      rawStackTrace:
        'DatabasePoolTimeoutError: unable to acquire connection within 5000ms\n  at CheckoutService.createPayment (src/checkout/service.ts:118)',
    },
  },
  {
    id: 'wh-datadog-redis',
    sourceLabel: 'Datadog Monitor',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    title: 'Cache service slowdowns affecting checkout',
    plainDescription:
      'Simulates a monitoring warning when high latency looks like a database issue, testing if OpsMemory avoids a previously failed fix.',
    payload: {
      alertSource: 'Datadog',
      service: 'payments-api',
      severity: 'P2',
      title: 'Payment requests timing out while cache connections sit idle',
      errorSignature: 'Cache client timeout after 3000ms while database usage remains moderate',
      deploymentVersion: 'v2.9.4',
      recentCommitHash: '4d20f91',
      metricsSnapshot: {
        latencyMs: 4300,
        errorRate: 12.1,
        cpuPercent: 52,
        memoryPercent: 61,
        dbConnectionsPercent: 68,
      },
      rawStackTrace:
        'CacheTimeoutError: waiting on cache lock key lock:payment:tx_992\n  at CacheClient.acquire (src/cache/lock.ts:64)',
    },
  },
  {
    id: 'wh-gha-memleak',
    sourceLabel: 'Release Monitor',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    title: 'Memory climbing continuously after new update',
    plainDescription:
      'Simulates an automatic alert triggered shortly after a release when application memory keeps rising toward capacity.',
    payload: {
      alertSource: 'GitHub Actions',
      service: 'notifications-worker',
      severity: 'P2',
      title: 'Memory usage climbed above 90% after release v1.8.2',
      errorSignature: 'Worker memory limit warning: 91% used and rising steadily',
      deploymentVersion: 'v1.8.2',
      recentCommitHash: 'b318e0a',
      metricsSnapshot: {
        latencyMs: 2650,
        errorRate: 6.4,
        cpuPercent: 63,
        memoryPercent: 91,
        dbConnectionsPercent: 40,
      },
      rawStackTrace:
        'MemoryWarning: process heap approaching configured container limit (1.82GB / 2.00GB)',
    },
  },
];

export const SimulationLauncher: React.FC<SimulationLauncherProps> = ({
  onScenarioLaunched,
}) => {
  const [scenarios, setScenarios] = useState<SimulationScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningScenarioId, setRunningScenarioId] = useState<string | null>(null);
  const [runningAlertId, setRunningAlertId] = useState<string | null>(null);
  const [showJsonId, setShowJsonId] = useState<string | null>(null);
  const [showEndpointHelp, setShowEndpointHelp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadScenarios = async () => {
      try {
        const list = await api.getScenarios();
        setScenarios(list);
      } catch (err: any) {
        setError(err.message || 'Could not load sample problems.');
      } finally {
        setLoading(false);
      }
    };
    loadScenarios();
  }, []);

  const handleLaunchScenario = async (scenarioId: string) => {
    setRunningScenarioId(scenarioId);
    setError(null);
    try {
      const incident = await api.launchScenario(scenarioId);
      onScenarioLaunched(incident);
    } catch (err: any) {
      setError(err.message || 'Failed to start sample problem.');
    } finally {
      setRunningScenarioId(null);
    }
  };

  const handleSendTestAlert = async (preset: AlertPreset) => {
    setRunningAlertId(preset.id);
    setError(null);
    try {
      const response = await api.ingestWebhook(preset.payload);
      onScenarioLaunched(response.incident);
    } catch (err: any) {
      setError(err.message || 'Failed to send test alert.');
    } finally {
      setRunningAlertId(null);
    }
  };

  const learningScenarios = scenarios.filter((s) => s.category === 'core_demo');
  const commonFailureScenarios = scenarios.filter((s) => s.category === 'system_failures');

  return (
    <div className="space-y-7 pb-8">
      {/* Feature Hero with Real Server Room Cabling Photograph */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 bg-gradient-to-br from-blue-50/50 via-white to-teal-50/40 flex flex-col justify-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold w-fit">
            <FlaskConical className="w-3.5 h-3.5" />
            Live Simulation &amp; Monitoring Webhooks
          </span>
          <h1 className="text-2xl font-bold text-[#0F1B33] tracking-tight">
            Sample Problems &amp; Automatic Alerts
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Test realistic production failures or simulate alerts from monitoring tools to watch OpsMemory investigate and apply past knowledge automatically.
          </p>
        </div>

        <div className="lg:col-span-4 relative min-h-[140px] lg:min-h-full bg-[#0F1B33]">
          <img
            src="/images/server-cables.jpg"
            alt="Network server room cabinets and structured cabling"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B33]/80 via-[#0F1B33]/25 to-transparent" />
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Guided Demo Scenarios */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#0F1B33]">
            Guided Demo Scenarios (Recommended)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Start a sample problem below to jump straight into its live investigation page.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Loading sample problems...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {learningScenarios.map((scenario) => {
              const isRunning = runningScenarioId === scenario.id;
              const isAvoidMistake = scenario.id === 'scenario-c-failed-fix';

              return (
                <div
                  key={scenario.id}
                  className={`bg-white rounded-xl border p-5 shadow-xs flex flex-col justify-between gap-4 border-t-[3px] ${
                    isAvoidMistake
                      ? 'border-slate-200 border-t-amber-500'
                      : scenario.hasPriorMemory
                      ? 'border-slate-200 border-t-teal-500'
                      : 'border-slate-200 border-t-blue-600'
                  }`}
                >
                  <div className="space-y-2.5">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        isAvoidMistake
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : scenario.hasPriorMemory
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {scenario.hasPriorMemory ? (
                        <History className="w-3 h-3" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                      {scenario.badge}
                    </span>

                    <h3 className="text-base font-bold text-[#0F1B33]">{scenario.name}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{scenario.description}</p>

                    <div className="bg-slate-50 border border-slate-200/70 rounded-lg p-3">
                      <p className="text-xs font-semibold text-slate-500 mb-0.5">What to look for</p>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {scenario.learningPoint}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchScenario(scenario.id)}
                    disabled={!!runningScenarioId || !!runningAlertId}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {isRunning ? 'Starting...' : 'Run Sample Problem'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Other Realistic Problems */}
      {commonFailureScenarios.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#0F1B33]">Other Realistic Problems</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Additional everyday software issues you can test at any time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {commonFailureScenarios.map((scenario) => {
              const isRunning = runningScenarioId === scenario.id;
              return (
                <div
                  key={scenario.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                      <CheckCircle2 className="w-3 h-3" />
                      {scenario.badge}
                    </span>
                    <h3 className="text-base font-bold text-[#0F1B33]">{scenario.name}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{scenario.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchScenario(scenario.id)}
                    disabled={!!runningScenarioId || !!runningAlertId}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 text-[#0F1B33] text-xs font-semibold rounded-lg transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 text-blue-600" />
                    {isRunning ? 'Starting...' : 'Run Sample'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Automatic Alerts */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-[#0F1B33]">Automatic Alerts</h2>
            </div>
            <p className="text-sm text-slate-600 max-w-2xl">
              Automatic alerts let your monitoring tools notify OpsMemory the moment something goes wrong. OpsMemory creates the incident, checks past knowledge, and prepares a suggested fix automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowEndpointHelp((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0F1B33] bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg self-start"
          >
            <Info className="w-3.5 h-3.5 text-blue-600" />
            {showEndpointHelp ? 'Hide setup info' : 'How to connect your monitor'}
          </button>
        </div>

        {showEndpointHelp && (
          <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-4 text-xs text-slate-700 space-y-1.5">
            <p className="font-semibold text-[#0F1B33]">Connecting an external monitoring tool:</p>
            <p>
              Configure your alert rule (PagerDuty, Datadog, Prometheus, or GitHub Actions) to send a{' '}
              <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded">POST</code>{' '}
              request to{' '}
              <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded">
                /api/incidents/webhook
              </code>{' '}
              with the service name, severity, and error details.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ALERT_PRESETS.map((preset) => {
            const isSending = runningAlertId === preset.id;
            const isJsonVisible = showJsonId === preset.id;

            return (
              <div
                key={preset.id}
                className="bg-slate-50/70 rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span
                    className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border ${preset.badgeClass}`}
                  >
                    {preset.sourceLabel}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F1B33]">{preset.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {preset.plainDescription}
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => handleSendTestAlert(preset)}
                    disabled={!!runningScenarioId || !!runningAlertId}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-white hover:bg-blue-600 hover:border-blue-600 hover:text-white border border-slate-200 text-[#0F1B33] text-xs font-semibold rounded-lg transition-colors"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    {isSending ? 'Sending Alert...' : 'Send Test Alert'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowJsonId(isJsonVisible ? null : preset.id)}
                    className="w-full inline-flex items-center justify-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#0F1B33] py-1"
                  >
                    {isJsonVisible ? (
                      <>
                        <ChevronUp className="w-3 h-3" />
                        Hide sample alert data
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3 h-3" />
                        Show sample alert data
                      </>
                    )}
                  </button>

                  {isJsonVisible && (
                    <pre className="text-[11px] bg-white border border-slate-200 rounded-lg p-2.5 text-slate-700 overflow-x-auto max-h-40">
                      {JSON.stringify(preset.payload, null, 2)}
                    </pre>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
