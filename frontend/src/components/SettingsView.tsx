import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Cpu,
  Bell,
  RotateCcw,
  User,
} from 'lucide-react';
import { UserProfile } from './LoginPage';
import { LlmStatus } from '../types';

interface SettingsViewProps {
  currentUser: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  hindsightConnected: boolean;
  hindsightModeLabel: string;
  hindsightBankId: string;
  llmStatus: LlmStatus;
  onReset: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  onUpdateUser,
  hindsightConnected,
  hindsightModeLabel,
  hindsightBankId,
  llmStatus,
  onReset,
}) => {
  const [name, setName] = useState(currentUser.name);
  const [role, setRole] = useState(currentUser.role);
  const [team, setTeam] = useState(currentUser.team);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/incidents/webhook`
      : '/api/incidents/webhook';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...currentUser,
      name: name.trim() || currentUser.name,
      role: role.trim() || 'Team Member',
      team: team.trim() || 'Engineering',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6 max-w-4xl pb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Settings</h1>
        <p className="text-base text-slate-600 mt-1">
          Manage your profile, inspect connected AI and knowledge services, and configure automatic alerts.
        </p>
      </div>

      {/* Profile Settings */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Your Profile</h2>
              <p className="text-sm text-slate-500">
                Used to attribute approvals and saved solutions
              </p>
            </div>
          </div>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-4 h-4" />
              Profile updated
            </span>
          )}
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <input
                type="email"
                disabled
                value={currentUser.email}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[15px] text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Role
              </label>
              <input
                type="text"
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Team
              </label>
              <input
                type="text"
                value={team}
                onChange={e => setTeam(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-[15px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
            >
              Save Profile
            </button>
          </div>
        </div>
      </form>

      {/* Connected Services */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3 border-t-[3px] border-t-violet-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">Knowledge Storage</h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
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
              {hindsightConnected ? 'Cloud Connected' : 'Local Mirror'}
            </span>
          </div>

          <dl className="text-sm space-y-2.5 pt-1">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Engine Mode</dt>
              <dd className="font-semibold text-slate-900">{hindsightModeLabel}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Knowledge Bank</dt>
              <dd className="font-mono text-xs text-violet-700 bg-violet-50 px-2.5 py-1 rounded">
                {hindsightBankId}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3 border-t-[3px] border-t-blue-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">AI Diagnosis Engine</h3>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                llmStatus.groqConfigured
                  ? 'bg-teal-50 text-teal-800 border-teal-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {llmStatus.groqConfigured ? 'Live Model' : 'Rule Fallback'}
            </span>
          </div>

          <dl className="text-sm space-y-2.5 pt-1">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Provider</dt>
              <dd className="font-semibold text-slate-900">{llmStatus.provider}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Active Model</dt>
              <dd className="font-mono text-xs text-slate-800 bg-slate-100 px-2.5 py-1 rounded">
                {llmStatus.model}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Automatic Alerts Endpoint */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Automatic Alert Endpoint</h3>
            <p className="text-sm text-slate-500">
              Send POST JSON payloads from PagerDuty, Datadog, Prometheus, or GitHub Actions
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <code className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 overflow-x-auto">
            {webhookUrl}
          </code>
          <button
            type="button"
            onClick={handleCopyWebhook}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0"
          >
            <Copy className="w-4 h-4" />
            <span>{copiedWebhook ? 'Copied!' : 'Copy URL'}</span>
          </button>
        </div>
      </div>

      {/* Reset Data */}
      <div className="bg-rose-50/50 rounded-2xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-rose-950">Reset Workspace Data</h3>
          <p className="text-sm text-rose-800/85 mt-0.5">
            Restore the initial seeded incidents and sample knowledge records cleanly.
          </p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2.5 bg-white hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-300 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors self-start sm:self-center shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Sample Data</span>
        </button>
      </div>
    </div>
  );
};
