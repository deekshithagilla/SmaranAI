import React, { useState, useEffect } from 'react';
import {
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
import { WorkflowBanner } from './WorkflowBanner';
import { formatTimeAgo } from '../utils/labels';

interface DashboardProps {
  incidents: Incident[];
  stats: DashboardStats | null;
  currentUser?: UserProfile | null;
  onSelectIncident: (id: string) => void;
  onOpenIncidents: () => void;
  onOpenSimulator: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  incidents,
  stats,
  currentUser,
  onSelectIncident,
  onOpenIncidents,
  onOpenSimulator,
}) => {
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
    .slice(0, 6);

  const activeCount = stats?.activeIncidents ?? incidents.filter(i => i.status !== 'resolved').length;
  const firstName = currentUser?.name?.split(' ')[0] || 'Engineer';

  return (
    <div className="space-y-7 pb-8">
      {/* Light Editorial Welcome Hero with Real Data Center Photo */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-5 bg-gradient-to-br from-white via-blue-50/35 to-violet-50/30">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-xs sm:text-[13px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Operations Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Welcome back, {firstName}
            </h1>
            <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
              Monitor system health, review average resolution gains, and explore lessons learned from resolved incidents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenIncidents}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors inline-flex items-center gap-2"
            >
              <span>View All Incidents ({incidents.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSimulator}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:border-violet-300 hover:bg-violet-50/50 text-slate-800 text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2"
            >
              <FlaskConical className="w-4 h-4 text-violet-600" />
              <span>Try Sample Problem</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 relative min-h-[190px] lg:min-h-full bg-slate-100 overflow-hidden">
          <img
            src="/images/datacenter-racks.jpg"
            alt="Production server racks inside modern data center"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
          <div className="relative z-10 h-full p-5 flex flex-col justify-end text-white">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              Live Infrastructure
            </span>
            <p className="text-sm text-slate-100 mt-0.5">
              Production services &amp; Hindsight knowledge synced
            </p>
          </div>
        </div>
      </div>

      {/* 4 Readable Semantic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onOpenIncidents}
          className="text-left bg-white p-6 rounded-2xl border border-slate-200 border-t-[3px] border-t-rose-500 shadow-xs hover:border-slate-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Current Incidents</span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tabular-nums">
            {activeCount}
          </p>
          <p className="text-sm text-slate-500 mt-1.5">Problems needing attention</p>
        </button>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 border-t-[3px] border-t-teal-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Successfully Fixed</span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tabular-nums">
            {stats?.resolvedToday ?? 0}
          </p>
          <p className="text-sm text-slate-500 mt-1.5">Issues resolved and verified</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 border-t-[3px] border-t-blue-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Average Fix Time</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tabular-nums">
            {stats?.avgResolutionTimeFormatted ?? '0m 0s'}
          </p>
          <p className="text-sm text-teal-700 font-medium mt-1.5">
            {stats?.learningAccelerationPercent ?? 50}% faster using history
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 border-t-[3px] border-t-violet-600 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Saved Knowledge</span>
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl sm:text-4xl font-bold text-slate-900 mt-3 tabular-nums">
            {stats?.historicalMemoriesCount ?? 0}
          </p>
          <p className="text-sm text-slate-500 mt-1.5 tabular-nums">
            {stats?.successfulResolutionsCount ?? 0} worked · {stats?.failedResolutionsCount ?? 0} avoided
          </p>
        </div>
      </div>

      {/* Weekly Intelligence Summary */}
      <div className="bg-white border border-violet-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-gradient-to-r from-violet-50/85 via-white to-blue-50/40 border-b border-violet-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsBriefOpen(prev => !prev)}
            className="text-left flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Weekly Intelligence Summary</h2>
              <p className="text-sm text-slate-600">
                Synthesized across {reflectBrief?.analyzedMemoriesCount ?? stats?.historicalMemoriesCount ?? 0} saved incident records
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadWeeklySummary}
              disabled={isBriefLoading}
              className="px-3.5 py-2 bg-white hover:bg-violet-50 text-violet-700 border border-violet-200 rounded-xl text-sm font-medium transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isBriefLoading ? 'animate-spin' : ''}`} />
              <span>{isBriefLoading ? 'Updating...' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBriefOpen(prev => !prev)}
              aria-label="Toggle weekly summary"
              className="p-2 text-slate-500 hover:text-slate-900 bg-white rounded-xl border border-slate-200"
            >
              {isBriefOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isBriefOpen && (
          <div className="p-6">
            {isBriefLoading && !reflectBrief ? (
              <p className="text-sm text-slate-500">Generating summary from past incidents...</p>
            ) : reflectBrief ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 bg-blue-50/50 border border-blue-200/80 border-l-4 border-l-blue-600 rounded-xl space-y-2">
                  <span className="text-sm font-semibold text-blue-950 block">Common Pattern</span>
                  <p className="text-[15px] text-slate-700 leading-relaxed">
                    {reflectBrief.topRecurringPattern}
                  </p>
                </div>

                <div className="p-5 bg-amber-50/60 border border-amber-200/80 border-l-4 border-l-amber-500 rounded-xl space-y-2">
                  <span className="text-sm font-semibold text-amber-950 block">Mistake to Avoid</span>
                  <p className="text-[15px] text-amber-950/90 leading-relaxed">
                    {reflectBrief.antiPatternWarning}
                  </p>
                </div>

                <div className="p-5 bg-teal-50/55 border border-teal-200/80 border-l-4 border-l-teal-600 rounded-xl space-y-2">
                  <span className="text-sm font-semibold text-teal-950 block">Suggested Improvement</span>
                  <p className="text-[15px] text-teal-950/90 leading-relaxed">
                    {reflectBrief.recommendedPreventiveAction}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No summary available yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Fix-Time Trend Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Fix Time Trend</h2>
              <p className="text-sm text-slate-500">
                Average minutes to solve an issue with vs. without saved knowledge
              </p>
            </div>
            <span className="text-sm font-semibold px-3 py-1 bg-teal-50 text-teal-800 border border-teal-200 rounded-full">
              {stats?.learningAccelerationPercent ?? 50}% faster
            </span>
          </div>

          <div className="h-52 w-full">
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
                  tick={{ fontSize: 13, fill: '#475569' }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 13, fill: '#0f172a', fontWeight: 500 }}
                  width={165}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  formatter={(value: any) => [`${value} minutes`, 'Average Fix Time']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="minutes" radius={[0, 8, 8, 0]} barSize={32}>
                  {trendChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Recent Activity</h2>
                <p className="text-sm text-slate-500">Latest updates across incidents</p>
              </div>
              <button
                type="button"
                onClick={onOpenIncidents}
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                All &rarr;
              </button>
            </div>

            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-400 py-10 text-center">No recent activity yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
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
                      className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full mt-2 shrink-0 ${dotColor}`} />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-slate-500 mt-0.5">
                            {item.incidentId} • {item.service}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 shrink-0 tabular-nums mt-1">
                        {formatTimeAgo(item.timestamp)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <WorkflowBanner />
    </div>
  );
};
