import React, { useState } from 'react';
import { Search, Plus, ArrowRight, AlertCircle } from 'lucide-react';
import { Incident } from '../types';
import { SeverityBadge, StatusBadge } from './ui/StatusBadges';
import { formatTimeAgo } from '../utils/labels';

interface IncidentsPageProps {
  incidents: Incident[];
  onSelectIncident: (id: string) => void;
  onOpenCreate: () => void;
}

export const IncidentsPage: React.FC<IncidentsPageProps> = ({
  incidents,
  onSelectIncident,
  onOpenCreate,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  const openCount = incidents.filter(i => i.status !== 'resolved').length;
  const resolvedCount = incidents.filter(i => i.status === 'resolved').length;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Incidents
          </h1>
          <p className="text-base text-slate-600 mt-1">
            Browse active problems, inspect past-knowledge matches, or report a new failure.
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              {openCount} open
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700">
              <span className="w-2 h-2 rounded-full bg-teal-500" />
              {resolvedCount} resolved
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCreate}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors inline-flex items-center gap-2 self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Report a Problem</span>
        </button>
      </div>

      {/* Filter & Search Toolbar + Spacious Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by problem, service, or ID..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={filterSeverity}
              onChange={e => setFilterSeverity(e.target.value)}
              className="text-sm bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 focus:outline-none focus:border-blue-600"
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
              className="text-sm bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              <option value="active">Open Only</option>
              <option value="resolved">Fixed Only</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs sm:text-[13px] font-semibold uppercase tracking-wide">
              <tr>
                <th className="py-3.5 px-5">Urgency</th>
                <th className="py-3.5 px-5">Problem</th>
                <th className="py-3.5 px-5">Service</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Past Knowledge</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[15px]">
              {filteredIncidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 px-4">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-base font-semibold text-slate-800">No matching incidents found</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Adjust your filters or click &ldquo;Report a Problem&rdquo; to create one.
                    </p>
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
                      <td className="py-4 px-5 whitespace-nowrap">
                        <SeverityBadge severity={inc.severity} />
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {inc.title}
                        </div>
                        <div className="text-sm text-slate-500 mt-0.5 tabular-nums">
                          {inc.id} • {formatTimeAgo(inc.createdAt)}
                        </div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="font-mono text-sm px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                          {inc.service}
                        </span>
                      </td>
                      <td className="py-4 px-5 whitespace-nowrap">
                        <StatusBadge status={inc.status} />
                      </td>
                      <td className="py-4 px-5 text-sm">
                        {inc.memoryMatches && inc.memoryMatches.length > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-violet-700 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-violet-600" />
                            Matched {inc.memoryMatches[0].incidentId || 'past problem'} ({inc.memoryMatches[0].relevanceScore}%)
                          </span>
                        ) : isResolved ? (
                          <span className="text-teal-700 font-semibold">Solution saved</span>
                        ) : (
                          <span className="text-slate-400">Ready to check</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onSelectIncident(inc.id);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                        >
                          <span>{isResolved ? 'View' : 'Open'}</span>
                          <ArrowRight className="w-4 h-4" />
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
