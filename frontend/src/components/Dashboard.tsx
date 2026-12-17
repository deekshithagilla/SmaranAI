import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Sparkles,
  FlaskConical,
  Plus,
} from 'lucide-react';
import { Incident, DashboardStats, SreIntelligenceBrief } from '../types';
import { UserProfile } from './LoginPage';
import { api } from '../api/client';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { SeverityBadge, StatusBadge } from './ui/StatusBadges';
import { WorkflowBanner } from './WorkflowBanner';
import { formatTimeAgo } from '../utils/labels';

interface DashboardProps {
  incidents: Incident[];
  stats: DashboardStats | null;
  currentUser?: UserProfile | null;
  onSelectIncident: (id: string) => void;
  onOpenCreate: () => void;
  onOpenSimulator: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  incidents,
  stats,
  currentUser,
  onSelectIncident,
  onOpenCreate,
  onOpenSimulator,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [reflectBrief, setReflectBrief] = useState<SreIntelligenceBrief | null>(null);
  const [isBriefLoading, setIsBriefLoading] = useState<boolean>(false);
  const [isBriefOpen, setIsBriefOpen] = useState<boolean>(true);

  const loadWeeklySummary = async () => {
    setIsBriefLoading(true);
    try {
      const brief = await api.getReflectBrief();
      setReflectBrief(brief);
    } catch (err) {
      console.error('Failed to load weekly summary', err);
    } finally {
      setIsBriefLoading(false);
    }
  };

  useEffect(() => {
    loadWeeklySummary();
  }, []);

  const filteredIncidents = incidents.filter(inc => {
    if (filterSeverity !== 'all' && inc.severity !== filterSeverity) return false;
    if (filterStatus === 'active' && inc.status === 'resolved') return false;
    if (filterStatus === 'resolved' && inc.status !== 'resolved') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        inc.title.toLowerCase().includes(q) ||
        inc.service.toLowerCase().includes(q) ||
        inc.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const avgWithKnowledge = stats?.avgResolutionTimeMinutes ?? 5.8;
  const baselineMinutes = Number(
    (avgWithKnowledge / (1 - (stats?.learningAccelerationPercent ?? 50) / 100)).toFixed(1)
  );
  const trendChartData = [
    {
      name: 'Without Past Knowledge',
      minutes: Math.max(avgWithKnowledge + 3, baselineMinutes),
      fill: '#94a3b8',
    },
    {
      name: 'With Past Knowledge',
      minutes: avgWithKnowledge,
      fill: '#0d9488',
    },
  ];

  const recentActivity = incidents
    .flatMap(inc =>
      inc.timeline.map(ev => ({
        incidentId: inc.id,
        service: inc.service,
        title: ev.title,
        source: ev.source,
        status: ev.status,
        timestamp: ev.timestamp,
      }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const activeCount = stats?.activeIncidents ?? incidents.filter(i => i.status !== 'resolved').length;
  const firstName = currentUser?.name?.split(' ')[0] || 'Engineer';

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Hero Banner with Real Data Center Photograph */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-4 bg-gradient-to-br from-white via-blue-50/30 to-violet-50/30">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Operations Command Center
            </span>
            <h1 className="text-2xl font-bold text-[#0F1B33] tracking-tight">
              Welcome back, {firstName}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Track live system incidents, compare new failures against saved resolutions, and prevent repeating mistakes from the past.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Report a Problem</span>
            </button>
            <button
              type="button"
              onClick={onOpenSimulator}
              className="px-4 py-2 bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50/50 text-[#0F1B33] text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <FlaskConical className="w-3.5 h-3.5 text-violet-600" />
              <span>Try Sample Problem</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[170px] lg:min-h-full bg-[#0F1B33] overflow-hidden">
          <img
            src="/images/datacenter-racks.jpg"
            alt="Production server racks inside modern data center"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B33]/85 via-[#0F1B33]/25 to-transparent" />
          <div className="relative z-10 h-full p-4 flex flex-col justify-end text-white">
            <span className="text-[11px] font-medium uppercase tracking-wider text-teal-300">
              Live Monitoring
            </span>
            <p className="text-xs text-slate-100 mt-0.5">
              Production systems &amp; memory bank synchronized
            </p>
          </div>
        </div>
      </div>

      {/* 4 Semantic Color-Keyed KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-[3px] border-t-rose-500 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Current Incidents</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#0F1B33] mt-2 tabular-nums">
            {activeCount}
          </p>
          <p className="text-xs text-slate-500 mt-1">Problems that still need a fix</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-[3px] border-t-teal-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Successfully Fixed</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#0F1B33] mt-2 tabular-nums">
            {stats?.resolvedToday ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Issues resolved and verified</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-[3px] border-t-blue-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Average Fix Time</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#0F1B33] mt-2 tabular-nums">
            {stats?.avgResolutionTimeFormatted ?? '0m 0s'}
          </p>
          <p className="text-xs text-teal-700 font-medium mt-1">
            About {stats?.learningAccelerationPercent ?? 50}% faster with memory
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 border-t-[3px] border-t-violet-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Past Problems Remembered</span>
            <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#0F1B33] mt-2 tabular-nums">
            {stats?.historicalMemoriesCount ?? 0}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats?.successfulResolutionsCount ?? 0} worked · {stats?.failedResolutionsCount ?? 0} mistakes to avoid
          </p>
        </div>
      </div>

      {/* Weekly Intelligence Summary — Soft Purple AI Highlight */}
      <div className="bg-white border border-violet-200/90 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-3.5 bg-gradient-to-r from-violet-50/90 via-violet-50/40 to-blue-50/40 border-b border-violet-100 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsBriefOpen(prev => !prev)}
            className="text-left flex items-center gap-2.5"
          >
            <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#0F1B33]">Weekly Intelligence Summary</h2>
              <p className="text-xs text-slate-600">
                Synthesized across {reflectBrief?.analyzedMemoriesCount ?? stats?.historicalMemoriesCount ?? 0} saved incidents
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadWeeklySummary}
              disabled={isBriefLoading}
              className="px-3 py-1.5 bg-white hover:bg-violet-50 text-violet-700 border border-violet-200 rounded-lg text-xs font-medium transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isBriefLoading ? 'animate-spin' : ''}`} />
              <span>{isBriefLoading ? 'Updating...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBriefOpen(prev => !prev)}
              aria-label="Toggle weekly summary"
              className="p-1.5 text-slate-500 hover:text-slate-900 bg-white rounded-lg border border-slate-200"
            >
              {isBriefOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isBriefOpen && (
          <div className="p-5">
            {isBriefLoading && !reflectBrief ? (
              <p className="text-xs text-slate-500">Generating summary from past incidents...</p>
            ) : reflectBrief ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-blue-50/50 border border-blue-200/80 border-l-4 border-l-blue-600 rounded-xl space-y-1.5">
                  <span className="font-semibold text-blue-950 block">Common Pattern</span>
                  <p className="text-slate-700 leading-relaxed">{reflectBrief.topRecurringPattern}</p>
                </div>

                <div className="p-4 bg-amber-50/60 border border-amber-200/80 border-l-4 border-l-amber-500 rounded-xl space-y-1.5">
                  <span className="font-semibold text-amber-950 block">Mistake to Avoid</span>
                  <p className="text-amber-950/90 leading-relaxed">{reflectBrief.antiPatternWarning}</p>
                </div>

                <div className="p-4 bg-teal-50/55 border border-teal-200/80 border-l-4 border-l-teal-600 rounded-xl space-y-1.5">
                  <span className="font-semibold text-teal-950 block">Suggested Improvement</span>
                  <p className="text-teal-950/90 leading-relaxed">{reflectBrief.recommendedPreventiveAction}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">No summary available yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Fix-Time Trend Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#0F1B33]">Fix Time Trend</h2>
              <p className="text-xs text-slate-500">
                Average minutes to solve an issue with vs. without saved knowledge
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
              {stats?.learningAccelerationPercent ?? 50}% faster with memory
            </span>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trendChartData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  unit="m"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#0f172a', fontWeight: 500 }}
                  width={150}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  formatter={(value: any) => [`${value} minutes`, 'Average Fix Time']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="minutes" radius={[0, 8, 8, 0]} barSize={30}>
                  {trendChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <h2 className="text-sm font-semibold text-[#0F1B33]">Recent Activity</h2>
          <p className="text-xs text-slate-500 mb-3.5">Latest updates across open and fixed issues</p>

          {recentActivity.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No recent activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentActivity.map((item, idx) => {
                const dotColor =
                  item.status === 'warning'
                    ? 'bg-amber-500'
                    : item.source === 'hindsight'
                    ? 'bg-violet-600'
                    : item.source === 'engineer'
                    ? 'bg-teal-600'
                    : 'bg-blue-600';

                return (
                  <li
                    key={`${item.incidentId}-${idx}`}
                    onClick={() => onSelectIncident(item.incidentId)}
                    className="text-xs flex items-start justify-between gap-2.5 pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0 cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.incidentId} • {item.service}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                      {formatTimeAgo(item.timestamp)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Clear 6-Step Workflow Orientation */}
      <WorkflowBanner compact />

      {/* Incidents List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by problem, service, or ID..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterSeverity}
              onChange={e => setFilterSeverity(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="all">All Urgency Levels</option>
              <option value="P1">Critical</option>
              <option value="P2">High</option>
              <option value="P3">Medium</option>
              <option value="P4">Low</option>
            </select>

            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="active">Open Only</option>
              <option value="resolved">Fixed Only</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-3 px-4">Urgency</th>
                <th className="py-3 px-4">Problem</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Past Knowledge</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-500">
                    No matching incidents found. Click &ldquo;Report a Problem&rdquo; to add one.
                  </td>
                </tr>
              ) : (
                filteredIncidents.map(inc => {
                  const isResolved = inc.status === 'resolved';
                  return (
                    <tr
                      key={inc.id}
                      onClick={() => onSelectIncident(inc.id)}
                      className="hover:bg-blue-50/35 cursor-pointer transition-colors group"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <SeverityBadge severity={inc.severity} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0F1B33] group-hover:text-blue-700 transition-colors">
                          {inc.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {inc.id} • {formatTimeAgo(inc.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {inc.service}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        {inc.memoryMatches && inc.memoryMatches.length > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-violet-700 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-600" />
                            Matched {inc.memoryMatches[0].incidentId || 'past problem'} ({inc.memoryMatches[0].relevanceScore}%)
                          </span>
                        ) : isResolved ? (
                          <span className="text-teal-700 font-medium">Solution saved</span>
                        ) : (
                          <span className="text-slate-400">Ready to check</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onSelectIncident(inc.id);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-700 rounded-lg font-medium transition-colors"
                        >
                          <span>{isResolved ? 'View' : 'Open'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
