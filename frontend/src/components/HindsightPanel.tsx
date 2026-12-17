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
    <div className="bg-white rounded-xl border border-violet-200/80 shadow-xs overflow-hidden">
      <div className="px-5 py-4 border-b border-violet-100 flex flex-wrap items-center justify-between gap-2 bg-violet-50/55">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#0F1B33]">Similar Past Problems</h2>
            <p className="text-xs text-slate-600">
              Previous incidents checked via Hindsight knowledge base
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {memoryTrace && (
            <button
              type="button"
              onClick={() => setShowTechnicalTrace(prev => !prev)}
              className="text-xs text-slate-700 hover:text-[#0F1B33] font-medium flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg transition"
            >
              <span>How system checked history</span>
              {showTechnicalTrace ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
          {onOpenExplorer && (
            <button
              type="button"
              onClick={onOpenExplorer}
              className="text-xs text-violet-700 hover:text-violet-900 font-medium flex items-center gap-1 px-2.5 py-1.5 bg-white border border-violet-200 rounded-lg transition"
            >
              <span>Browse All</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {memoryTrace && showTechnicalTrace && (
        <div className="px-5 py-4 bg-violet-50/30 border-b border-violet-100 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span>Found: <strong className="text-[#0F1B33]">{memoryTrace.memoriesRetrieved}</strong></span>
            <span>•</span>
            <span>Mistakes flagged: <strong className="text-[#0F1B33]">{memoryTrace.negativeMemoriesFlagged}</strong></span>
            <span>•</span>
            <span>
              Save status:{' '}
              <strong className="text-[#0F1B33]">
                {memoryTrace.retainStatus === 'postmortem_retained'
                  ? 'Summary Saved'
                  : memoryTrace.retainStatus === 'experience_retained'
                  ? 'Solution Saved'
                  : 'Waiting for Fix'}
              </strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {memoryTrace.steps.map((step, idx) => (
              <div
                key={`${step.operation}-${idx}`}
                className="p-3 bg-white border border-violet-200/70 rounded-lg text-xs"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-violet-700 block mb-1">
                  {step.operation}
                </span>
                <p className="font-medium text-[#0F1B33]">{step.title}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-5 space-y-4">
        {isInvestigating ? (
          <p className="text-xs text-slate-600 py-4 text-center">
            Searching past incidents for similar symptoms...
          </p>
        ) : memories.length === 0 ? (
          <div className="p-6 text-center bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-xs font-medium text-slate-700">No similar past problems found yet</p>
            <p className="text-xs text-slate-500 mt-1">
              This is a new type of issue. Once you fix and save it, future issues like this will be solved faster.
            </p>
          </div>
        ) : (
          <>
            {hasNegativeMemories && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-amber-950">Warning: A previous fix attempt failed</p>
                  <p className="text-amber-900 mt-0.5 leading-relaxed">
                    Past records show increasing the database pool did not solve this symptom when cache timeouts were present (INC-1098). Focus on the cache server instead.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {memories.map((mem, idx) => {
                const isSuccess = mem.outcome === 'success';
                return (
                  <div
                    key={mem.id || idx}
                    className={`p-4 rounded-xl border text-xs space-y-3 border-l-4 ${
                      mem.isNegativeExample
                        ? 'bg-amber-50/40 border-amber-200 border-l-rose-500'
                        : 'bg-white border-slate-200 border-l-teal-500'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#0F1B33]">
                          {mem.incidentId ? `Past Incident ${mem.incidentId}` : mem.title}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {mem.service}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-full font-semibold">
                          {mem.relevanceScore}% match
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium border ${
                            isSuccess
                              ? 'bg-teal-50 text-teal-800 border-teal-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {isSuccess ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Fixed in {mem.recoveryTimeMinutes || 4}m</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" />
                              <span>Fix failed</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[11px] font-medium text-slate-500 block">Why it happened</span>
                        <p className="text-slate-800 mt-0.5">{mem.rootCause}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-medium text-slate-500 block">
                          {mem.isNegativeExample ? 'Attempt that failed' : 'How it was fixed'}
                        </span>
                        <p className={`mt-0.5 font-medium ${mem.isNegativeExample ? 'text-rose-700' : 'text-teal-800'}`}>
                          {mem.resolution}
                        </p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg text-slate-700">
                      <span className="font-semibold text-[#0F1B33]">Why this helps: </span>
                      {mem.whyMatters}
                      {mem.engineerFeedback && (
                        <p className="text-slate-500 italic mt-1">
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
