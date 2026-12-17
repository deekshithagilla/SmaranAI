import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import { RecalledMemoryMatch, MemoryTrace } from '../types';

interface HindsightPanelProps {
  memories: RecalledMemoryMatch[];
  memoryTrace?: MemoryTrace;
  isInvestigating?: boolean;
  onOpenExplorer?: () => void;
}

export const HindsightPanel: React.FC<HindsightPanelProps> = ({
  memories,
  memoryTrace,
  isInvestigating = false,
  onOpenExplorer,
}) => {
  const hasNegativeMemories = memories.some(m => m.isNegativeExample);
  const [showTechnicalTrace, setShowTechnicalTrace] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-violet-200/90 shadow-xs overflow-hidden">
      <div className="px-6 py-4 border-b border-violet-100 flex flex-wrap items-center justify-between gap-3 bg-violet-50/55">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Similar Past Problems</h2>
            <p className="text-sm text-slate-600">
              Previous incidents recalled from your Hindsight knowledge base
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {memoryTrace && (
            <button
              type="button"
              onClick={() => setShowTechnicalTrace(prev => !prev)}
              className="text-sm text-slate-700 hover:text-slate-900 font-medium flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-xl transition"
            >
              <span>How history was checked</span>
              {showTechnicalTrace ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
          {onOpenExplorer && (
            <button
              type="button"
              onClick={onOpenExplorer}
              className="text-sm text-violet-700 hover:text-violet-900 font-semibold flex items-center gap-1.5 px-3 py-1.5 bg-white border border-violet-200 rounded-xl transition"
            >
              <span>Browse All</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {memoryTrace && showTechnicalTrace && (
        <div className="px-6 py-4 bg-violet-50/30 border-b border-violet-100 space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span>Found: <strong className="text-slate-900">{memoryTrace.memoriesRetrieved}</strong></span>
            <span>•</span>
            <span>Mistakes flagged: <strong className="text-slate-900">{memoryTrace.negativeMemoriesFlagged}</strong></span>
            <span>•</span>
            <span>
              Save status:{' '}
              <strong className="text-slate-900">
                {memoryTrace.retainStatus === 'postmortem_retained'
                  ? 'Summary Saved'
                  : memoryTrace.retainStatus === 'experience_retained'
                  ? 'Solution Saved'
                  : 'Waiting for Fix'}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {memoryTrace.steps.map((step, idx) => (
              <div
                key={`${step.operation}-${idx}`}
                className="p-3.5 bg-white border border-violet-200/70 rounded-xl text-sm"
              >
                <span className="text-xs font-bold uppercase tracking-wide text-violet-700 block mb-1">
                  {step.operation}
                </span>
                <p className="font-semibold text-slate-900">{step.title}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 space-y-4">
        {isInvestigating ? (
          <p className="text-base text-slate-600 py-6 text-center">
            Searching past incidents for similar symptoms...
          </p>
        ) : memories.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-base font-semibold text-slate-800">No similar past problems found yet</p>
            <p className="text-sm text-slate-600 mt-1">
              This looks like a new pattern. Once you resolve and save it, future issues like this will be solved faster.
            </p>
          </div>
        ) : (
          <>
            {hasNegativeMemories && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold text-amber-950">Warning: A previous fix attempt failed</p>
                  <p className="text-amber-900 mt-0.5 leading-relaxed">
                    Past records show increasing the database pool did not solve this symptom when cache timeouts were present (INC-1098). Focus on the cache server instead.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {memories.map((mem, idx) => {
                const isSuccess = mem.outcome === 'success';
                return (
                  <div
                    key={mem.id || idx}
                    className={`p-5 rounded-xl border space-y-3.5 border-l-4 ${
                      mem.isNegativeExample
                        ? 'bg-amber-50/40 border-amber-200 border-l-rose-500'
                        : 'bg-white border-slate-200 border-l-teal-500'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-base font-bold text-slate-900">
                          {mem.incidentId ? `Past Incident ${mem.incidentId}` : mem.title}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          {mem.service}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 bg-violet-50 text-violet-700 border border-violet-200 rounded-full text-xs sm:text-[13px] font-semibold">
                          {mem.relevanceScore}% match
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-[13px] font-semibold border ${
                            isSuccess
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {isSuccess ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Fixed in {mem.recoveryTimeMinutes || 4}m</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Fix failed</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 block">
                          Why it happened
                        </span>
                        <p className="text-[15px] text-slate-800 mt-1">{mem.rootCause}</p>
                      </div>
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 block">
                          {mem.isNegativeExample ? 'Attempt that failed' : 'How it was fixed'}
                        </span>
                        <p className={`mt-1 text-[15px] font-semibold ${mem.isNegativeExample ? 'text-rose-700' : 'text-teal-800'}`}>
                          {mem.resolution}
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl text-sm text-slate-700">
                      <span className="font-semibold text-slate-900">Why this helps: </span>
                      {mem.whyMatters}
                      {mem.engineerFeedback && (
                        <p className="text-slate-600 italic mt-1">
                          Team note: &ldquo;{mem.engineerFeedback}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
