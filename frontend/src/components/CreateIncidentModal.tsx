import React, { useState } from 'react';
import {
  X,
  Sparkles,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import { Incident, Severity } from '../types';
import { api } from '../api/client';

interface CreateIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (incident: Incident) => void;
}

export const CreateIncidentModal: React.FC<CreateIncidentModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [description, setDescription] = useState(
    "Payments API latency increased to 5.2 seconds after today's update. Database connections reached 98%."
  );
  const [title, setTitle] = useState('');
  const [service, setService] = useState('payments-api');
  const [severity, setSeverity] = useState<Severity>('P1');
  const [environment, setEnvironment] = useState<'production' | 'staging'>('production');

  const [errorRate, setErrorRate] = useState<number>(18.5);
  const [latencyMs, setLatencyMs] = useState<number>(4800);
  const [cpuPercent, setCpuPercent] = useState<number>(75);
  const [memoryPercent, setMemoryPercent] = useState<number>(68);
  const [dbConnectionsPercent, setDbConnectionsPercent] = useState<number>(98);
  const [deploymentVersion, setDeploymentVersion] = useState('v2.8.2');
  const [logsText, setLogsText] = useState(
    '[ERROR] Timed out waiting for database connection from pool\n[FATAL] HTTP 504 timeout on checkout'
  );

  if (!isOpen) return null;

  const handleAutoFill = async () => {
    if (!description.trim()) return;
    setIsParsing(true);
    setError(null);
    try {
      const parsed = await api.parseNaturalLanguage(description);
      if (parsed.title) setTitle(parsed.title);
      if (parsed.service) setService(parsed.service);
      if (parsed.severity) setSeverity(parsed.severity);
      if (parsed.metrics) {
        if (parsed.metrics.errorRate !== undefined) setErrorRate(parsed.metrics.errorRate);
        if (parsed.metrics.latencyMs !== undefined) setLatencyMs(parsed.metrics.latencyMs);
        if (parsed.metrics.dbConnectionsPercent !== undefined) setDbConnectionsPercent(parsed.metrics.dbConnectionsPercent);
        if (parsed.metrics.cpuPercent !== undefined) setCpuPercent(parsed.metrics.cpuPercent);
        if (parsed.metrics.memoryPercent !== undefined) setMemoryPercent(parsed.metrics.memoryPercent);
      }
      if (parsed.deployment?.version) setDeploymentVersion(parsed.deployment.version);
    } catch (err: any) {
      setError(err.message || 'Could not extract details from description.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() && !title.trim()) {
      setError('Please describe what went wrong.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const logs = logsText
        .split('\n')
        .map(l => l.trim())
        .filter(Boolean);

      const incident = await api.createIncident({
        title: title.trim() || description.trim().slice(0, 68),
        service,
        severity,
        environment,
        description: description.trim(),
        metrics: {
          errorRate: Number(errorRate),
          latencyMs: Number(latencyMs),
          cpuPercent: Number(cpuPercent),
          memoryPercent: Number(memoryPercent),
          dbConnectionsPercent: Number(dbConnectionsPercent),
          timestamp: new Date().toISOString(),
        },
        deployment: deploymentVersion.trim()
          ? {
              version: deploymentVersion.trim(),
              deployedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
              commitHash: '8f7a1b2',
              author: 'team@smaranai.io',
              description: 'Recent application update',
              changedFiles: ['config/production.json', 'src/db/connection.ts'],
            }
          : undefined,
        logs: logs.length > 0 ? logs : ['[WARN] Problem reported by team'],
      });

      onCreated(incident);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create incident.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-blue-50/60 via-white to-violet-50/40 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Report a New Problem</h2>
            <p className="text-sm text-slate-600">
              Describe the issue in plain English and let SmaranAI check past solutions.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">What is happening?</label>
              <button
                type="button"
                onClick={handleAutoFill}
                disabled={isParsing || !description.trim()}
                className="text-sm text-violet-700 hover:text-violet-900 font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                {isParsing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Reading text...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Auto-fill fields from text</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Example: Customers are seeing slow checkout and timeout errors on the payment service..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Short Summary <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Payment service running slowly"
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Affected Service</label>
              <select
                value={service}
                onChange={e => setService(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="payments-api">payments-api</option>
                <option value="checkout-api">checkout-api</option>
                <option value="auth-service">auth-service</option>
                <option value="order-service">order-service</option>
                <option value="cache-cluster">cache-cluster</option>
                <option value="postgres-primary">postgres-primary</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Urgency Level</label>
              <select
                value={severity}
                onChange={e => setSeverity(e.target.value as Severity)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              >
                <option value="P1">Critical — Users blocked</option>
                <option value="P2">High — Noticeably slow or errors</option>
                <option value="P3">Medium — Minor impact</option>
                <option value="P4">Low — Non-urgent</option>
              </select>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced(prev => !prev)}
              className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-sm font-medium text-slate-700 transition"
            >
              <span>Optional: System metrics, recent updates &amp; logs</span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAdvanced && (
              <div className="p-4 space-y-3 bg-white border-t border-slate-200 text-sm">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Error Rate (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={errorRate}
                      onChange={e => setErrorRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Response Time (ms)</label>
                    <input
                      type="number"
                      value={latencyMs}
                      onChange={e => setLatencyMs(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">DB Usage (%)</label>
                    <input
                      type="number"
                      value={dbConnectionsPercent}
                      onChange={e => setDbConnectionsPercent(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">CPU (%)</label>
                    <input
                      type="number"
                      value={cpuPercent}
                      onChange={e => setCpuPercent(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Memory (%)</label>
                    <input
                      type="number"
                      value={memoryPercent}
                      onChange={e => setMemoryPercent(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Environment</label>
                    <select
                      value={environment}
                      onChange={e => setEnvironment(e.target.value as 'production' | 'staging')}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="production">Production</option>
                      <option value="staging">Staging</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Recent Software Version</label>
                  <input
                    type="text"
                    value={deploymentVersion}
                    onChange={e => setDeploymentVersion(e.target.value)}
                    placeholder="e.g. v2.8.2"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Error Log Lines</label>
                  <textarea
                    rows={2}
                    value={logsText}
                    onChange={e => setLogsText(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create & Open Problem'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
