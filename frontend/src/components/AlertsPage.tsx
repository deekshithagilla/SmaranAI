import React, { useState } from 'react';
import { Incident, WebhookAlertPayload } from '../types';
import { api } from '../api/client';
import { Bell, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

interface AlertsPageProps {
  onIncidentTriggered: (incident: Incident) => void;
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
      'Simulates a monitoring warning when high latency looks like a database issue, testing whether SmaranAI avoids a previously failed fix.',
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

export const AlertsPage: React.FC<AlertsPageProps> = ({ onIncidentTriggered }) => {
  const [runningAlertId, setRunningAlertId] = useState<string | null>(null);
  const [showJsonId, setShowJsonId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/incidents/webhook`
      : '/api/incidents/webhook';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSendTestAlert = async (preset: AlertPreset) => {
    setRunningAlertId(preset.id);
    setError(null);
    try {
      const response = await api.ingestWebhook(preset.payload);
      onIncidentTriggered(response.incident);
    } catch (err: any) {
      setError(err.message || 'Failed to send test alert.');
    } finally {
      setRunningAlertId(null);
    }
  };

  return (
    <div className="space-y-7 pb-8">
      {/* Feature Hero with Real Server Network Photography */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-8 bg-gradient-to-br from-amber-50/45 via-white to-blue-50/40 flex flex-col justify-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs sm:text-[13px] font-semibold w-fit">
            <Bell className="w-3.5 h-3.5" />
            Monitoring Webhook Ingestion
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Automatic Alerts
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            Connect monitoring tools so SmaranAI automatically creates incidents, checks past knowledge, and prepares a recommended fix before anyone logs in.
          </p>
        </div>

        <div className="lg:col-span-4 relative min-h-[170px] lg:min-h-full bg-slate-100">
          <img
            src="/images/server-cables.jpg"
            alt="Network server room cabinets and structured cabling"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent" />
        </div>
      </div>

      {/* Endpoint Configuration Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Your Webhook Endpoint</h2>
          <p className="text-sm text-slate-600 mt-1">
            Point PagerDuty, Datadog, Prometheus, or GitHub Actions alert notifications to send a POST request to this URL:
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <code className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 overflow-x-auto">
            {webhookUrl}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied URL' : 'Copy Endpoint'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Interactive Alert Triggers */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Send a Test Alert</h2>
          <p className="text-base text-slate-600 mt-0.5">
            Trigger realistic alert payloads to watch SmaranAI ingest and investigate an incident automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ALERT_PRESETS.map((preset) => {
            const isSending = runningAlertId === preset.id;
            const isJsonVisible = showJsonId === preset.id;

            return (
              <div
                key={preset.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <span
                    className={`inline-block text-[13px] font-semibold px-3 py-1 rounded-full border ${preset.badgeClass}`}
                  >
                    {preset.sourceLabel}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{preset.title}</h3>
                  <p className="text-[15px] text-slate-600 leading-relaxed">
                    {preset.plainDescription}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleSendTestAlert(preset)}
                    disabled={!!runningAlertId}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    {isSending ? 'Sending Alert...' : 'Send Test Alert'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowJsonId(isJsonVisible ? null : preset.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 py-1.5"
                  >
                    {isJsonVisible ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        Hide sample alert data
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        Show sample alert data
                      </>
                    )}
                  </button>

                  {isJsonVisible && (
                    <pre className="text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-700 overflow-x-auto max-h-48">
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
