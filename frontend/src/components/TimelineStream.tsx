import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { TimelineEvent } from '../types';

interface TimelineStreamProps {
  timeline: TimelineEvent[];
  isInvestigating?: boolean;
}

export const TimelineStream: React.FC<TimelineStreamProps> = ({
  timeline,
  isInvestigating = false,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Step-by-Step Activity</h2>
          <p className="text-sm text-slate-500">Everything checked and executed for this incident</p>
        </div>
        <span className="text-sm font-medium text-slate-500 tabular-nums">
          {isInvestigating ? 'Working...' : `${timeline.length} steps`}
        </span>
      </div>

      <div className="space-y-3">
        {timeline.map((event, idx) => {
          const isOpen = Boolean(expanded[event.id]);
          const isWarning = event.status === 'warning';
          const isMemory = event.source === 'hindsight';
          const isEngineer = event.source === 'engineer';

          return (
            <div
              key={event.id || idx}
              onClick={() =>
                event.detail && setExpanded(prev => ({ ...prev, [event.id]: !prev[event.id] }))
              }
              className={`p-4 rounded-xl border transition ${
                event.detail ? 'cursor-pointer hover:border-slate-300' : ''
              } ${
                isWarning
                  ? 'bg-amber-50/60 border-amber-200'
                  : isMemory
                  ? 'bg-violet-50/40 border-violet-200/80'
                  : isEngineer
                  ? 'bg-teal-50/40 border-teal-200/80'
                  : 'bg-slate-50/70 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {isWarning ? (
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : isMemory ? (
                    <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
                  ) : isEngineer ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  )}
                  <span className="text-[15px] font-semibold text-slate-900">{event.title}</span>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-400 tabular-nums">
                  <span>
                    {new Date(event.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {event.detail && (isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />)}
                </div>
              </div>

              <p className="text-sm text-slate-600 mt-1.5 pl-6.5 leading-relaxed">{event.description}</p>

              {isOpen && event.detail && (
                <div className="mt-2.5 ml-6 p-3 bg-white border border-slate-200 rounded-xl font-mono text-xs text-slate-700 overflow-x-auto whitespace-pre-wrap">
                  {event.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
