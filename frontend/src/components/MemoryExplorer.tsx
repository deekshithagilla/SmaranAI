import React, { useEffect, useMemo, useState } from 'react';
import { StoredMemoryRecord } from '../types';
import { api } from '../api/client';
import { formatTimeAgo } from '../utils/labels';
import {
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  BookOpen,
  Sparkles,
} from 'lucide-react';

interface MemoryExplorerProps {
  onSelectIncidentId?: (id: string) => void;
}

const SUGGESTED_QUERIES = [
  'payment service slow database connections',
  'when increasing database connections failed',
  'cache timeout causing errors',
  'memory growing steadily after update',
];

const OUTCOME_BADGE: Record<
  string,
  { label: string; className: string; borderAccent: string; icon: React.ReactNode }
> = {
  success: {
    label: 'Fix Worked',
    className: 'bg-teal-50 text-teal-800 border-teal-200',
    borderAccent: 'border-l-teal-500',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  failed: {
    label: 'Did Not Work',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    borderAccent: 'border-l-rose-500',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
  partial: {
    label: 'Partially Helped',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    borderAccent: 'border-l-amber-500',
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
};

function summarizeMemoryContent(mem: StoredMemoryRecord): string {
  const cleaned = mem.content
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith('Incident ID:') &&
        !line.startsWith('Bank:') &&
        !line.startsWith('Tags:')
    );

  const summaryLine = cleaned.find(
    (line) =>
      line.toLowerCase().startsWith('symptoms:') ||
      line.toLowerCase().startsWith('summary:') ||
      line.length > 24
  );

  const raw = summaryLine || cleaned[0] || mem.content;
  return raw.length > 180 ? `${raw.slice(0, 177)}...` : raw;
}

export const MemoryExplorer: React.FC<MemoryExplorerProps> = ({ onSelectIncidentId }) => {
  const [memories, setMemories] = useState<StoredMemoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedService, setSelectedService] = useState<string>('ALL');
  const [selectedOutcome, setSelectedOutcome] = useState<string>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const loadAllMemories = async () => {
    setLoading(true);
    setError(null);
    setHasSearched(false);
    try {
      const data = await api.getMemories();
      setMemories(data.memories);
    } catch (err: any) {
      setError(err.message || 'Could not load past incident knowledge.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllMemories();
  }, []);

  const services = useMemo(() => {
    const unique = new Set<string>();
    memories.forEach((m) => {
      if (m.service) unique.add(m.service);
    });
    return Array.from(unique).sort();
  }, [memories]);

  const handleSearch = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const activeQuery = customQuery !== undefined ? customQuery : query;
    if (customQuery !== undefined) setQuery(customQuery);

    if (!activeQuery.trim()) {
      await loadAllMemories();
      return;
    }

    setSearching(true);
    setError(null);
    setHasSearched(true);
    try {
      const results = await api.recallMemories(activeQuery, {
        service: selectedService !== 'ALL' ? selectedService : undefined,
        outcome: selectedOutcome !== 'ALL' ? selectedOutcome : undefined,
      });
      setMemories(results);
    } catch (err: any) {
      setError(err.message || 'Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleClear = async () => {
    setQuery('');
    setSelectedService('ALL');
    setSelectedOutcome('ALL');
    await loadAllMemories();
  };

  const filteredMemories = useMemo(() => {
    return memories.filter((mem) => {
      if (selectedService !== 'ALL' && mem.service !== selectedService) return false;
      if (selectedOutcome !== 'ALL' && mem.outcome !== selectedOutcome) return false;
      return true;
    });
  }, [memories, selectedService, selectedOutcome]);

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Feature Intro Banner with Real Engineering Workspace Photograph */}
      <div className="bg-white rounded-2xl border border-violet-200/80 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 bg-gradient-to-br from-violet-50/70 via-white to-blue-50/40 flex flex-col justify-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-semibold w-fit">
            <BookOpen className="w-3.5 h-3.5" />
            Shared Team Memory Bank
          </span>
          <h1 className="text-2xl font-bold text-[#0F1B33] tracking-tight">
            Past Incident Knowledge
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Search previous failures in plain English to see exact root causes, fixes that worked rapidly, and attempts that failed.
          </p>
        </div>

        <div className="lg:col-span-4 relative min-h-[140px] lg:min-h-full bg-[#0F1B33]">
          <img
            src="/images/engineer-workspace.jpg"
            alt="Software engineer reviewing code and incident logs on laptop"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B33]/80 via-[#0F1B33]/20 to-transparent" />
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search in plain English (e.g., slow checkout after update)"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-600"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold rounded-xl shadow-xs transition-colors whitespace-nowrap"
            >
              {searching ? 'Searching...' : 'Find Similar'}
            </button>
            {(query || selectedService !== 'ALL' || selectedOutcome !== 'ALL' || hasSearched) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-xl transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Suggested Queries */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Try asking:</span>
          {SUGGESTED_QUERIES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => handleSearch(undefined, example)}
              className="text-xs px-3 py-1 rounded-full bg-violet-50/70 hover:bg-violet-100 text-violet-800 border border-violet-200/80 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="memory-service-filter" className="text-xs font-semibold text-slate-600">
              Service:
            </label>
            <select
              id="memory-service-filter"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">All services</option>
              {services.map((svc) => (
                <option key={svc} value={svc}>
                  {svc}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="memory-outcome-filter" className="text-xs font-semibold text-slate-600">
              Result:
            </label>
            <select
              id="memory-outcome-filter"
              value={selectedOutcome}
              onChange={(e) => setSelectedOutcome(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-blue-600"
            >
              <option value="ALL">All outcomes</option>
              <option value="success">Fix Worked</option>
              <option value="failed">Did Not Work</option>
              <option value="partial">Partially Helped</option>
            </select>
          </div>

          <span className="ml-auto text-xs font-medium text-slate-500 tabular-nums">
            Showing {filteredMemories.length} saved {filteredMemories.length === 1 ? 'record' : 'records'}
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Clean Unified Results Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading saved incident knowledge...
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="p-12 text-center space-y-2.5">
            <div className="w-11 h-11 rounded-full bg-violet-50 text-violet-500 flex items-center justify-center mx-auto">
              <BookOpen className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-[#0F1B33]">No matching past incidents found</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try clearing your search query or choosing a different service filter above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredMemories.map((mem) => {
              const outcomeMeta = mem.outcome ? OUTCOME_BADGE[mem.outcome] : null;
              const isExpanded = !!expandedIds[mem.id];

              return (
                <div
                  key={mem.id}
                  className={`p-5 sm:p-6 border-l-4 transition-colors hover:bg-slate-50/60 ${
                    outcomeMeta?.borderAccent || 'border-l-blue-500'
                  }`}
                >
                  {/* Top Row */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {mem.service && (
                          <span className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {mem.service}
                          </span>
                        )}
                        {outcomeMeta && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${outcomeMeta.className}`}
                          >
                            {outcomeMeta.icon}
                            {outcomeMeta.label}
                          </span>
                        )}
                        {mem.incidentId && (
                          <span className="text-xs text-slate-500 tabular-nums">{mem.incidentId}</span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0F1B33]">
                        {mem.rootCause || 'Saved Incident Observation'}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                      {mem.recoveryTimeMinutes !== undefined && (
                        <span className="inline-flex items-center gap-1 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full text-teal-800 font-medium">
                          <Clock className="w-3.5 h-3.5 text-teal-600" />
                          Fixed in {mem.recoveryTimeMinutes}m
                        </span>
                      )}
                      <span>{formatTimeAgo(mem.timestamp)}</span>
                    </div>
                  </div>

                  {/* Readable 2-Column Content */}
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="bg-slate-50/80 rounded-lg p-3.5 border border-slate-100">
                      <p className="text-xs font-semibold text-slate-500 mb-1">What happened</p>
                      <p className="text-slate-800 leading-relaxed text-[13px]">
                        {summarizeMemoryContent(mem)}
                      </p>
                    </div>

                    <div
                      className={`rounded-lg p-3.5 border ${
                        mem.outcome === 'failed'
                          ? 'bg-rose-50/50 border-rose-200/70'
                          : 'bg-teal-50/45 border-teal-200/70'
                      }`}
                    >
                      <p className="text-xs font-semibold text-slate-600 mb-1">
                        {mem.outcome === 'failed' ? 'Attempted fix (did not work)' : 'How it was fixed'}
                      </p>
                      <p
                        className={`leading-relaxed text-[13px] font-medium ${
                          mem.outcome === 'failed' ? 'text-rose-800' : 'text-teal-950'
                        }`}
                      >
                        {mem.resolution || 'No resolution details recorded.'}
                      </p>
                    </div>
                  </div>

                  {/* Takeaway & Raw Notes Toggle */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {mem.engineerFeedback ? (
                      <div className="flex items-start gap-2 text-slate-700 bg-violet-50/60 border border-violet-100 rounded-lg px-3 py-2 flex-1">
                        <Sparkles className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
                        <p>
                          <span className="font-semibold text-[#0F1B33]">Team takeaway: </span>
                          {mem.engineerFeedback}
                        </p>
                      </div>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleExpanded(mem.id)}
                        className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#0F1B33]"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            Hide technical notes
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            Show technical notes
                          </>
                        )}
                      </button>

                      {mem.incidentId && onSelectIncidentId && mem.incidentId.startsWith('INC-') && (
                        <button
                          type="button"
                          onClick={() => onSelectIncidentId(mem.incidentId!)}
                          className="font-semibold text-blue-600 hover:text-blue-800"
                        >
                          View incident &rarr;
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 bg-slate-50 rounded-lg border border-slate-200 p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-slate-600">Full saved record</p>
                      <p className="text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {mem.content}
                      </p>
                      {mem.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {mem.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
