import React from 'react';
import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { StatelessComparisonResult } from '../types';

interface ComparisonCardProps {
  comparison: StatelessComparisonResult | null;
  isLoading: boolean;
}

export const ComparisonCard: React.FC<ComparisonCardProps> = ({
  comparison,
  isLoading,
}) => {
  return (
    <div className="bg-white rounded-xl border border-violet-200 shadow-xs overflow-hidden">
      <div className="px-5 py-3.5 border-b border-violet-100 bg-gradient-to-r from-violet-50/80 to-blue-50/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <div>
            <h3 className="text-sm font-semibold text-[#0F1B33]">
              Without Past Knowledge vs. With OpsMemory AI
            </h3>
            <p className="text-xs text-slate-600">
              See how saved history changes the diagnosis and saves fix time.
            </p>
          </div>
        </div>
        {comparison && comparison.timeSavedMinutes > 0 && (
          <span className="px-2.5 py-1 bg-teal-50 text-teal-800 border border-teal-200 rounded-full text-xs font-semibold">
            Saves ~{comparison.timeSavedMinutes} min
          </span>
        )}
      </div>

      <div className="p-5">
        {isLoading && !comparison ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
            <span>Comparing both approaches...</span>
          </div>
        ) : comparison ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            {/* Standard AI without history */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-semibold text-slate-700">Without Past Knowledge</span>
                <span className="text-slate-500 tabular-nums">
                  Est. {comparison.statelessEstimatedMttrMinutes} min
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-500 block">Likely Guess</span>
                <p className="text-slate-800 mt-0.5 leading-relaxed">{comparison.statelessDiagnosis}</p>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-500 block">Generic Suggestion</span>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{comparison.statelessSuggestedFix}</p>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{comparison.statelessRiskWarning}</p>
              </div>
            </div>

            {/* OpsMemory with Hindsight knowledge */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50/60 to-teal-50/40 border border-violet-200 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-violet-200/70">
                <span className="font-semibold text-violet-950">With OpsMemory Past Knowledge</span>
                <span className="font-semibold text-teal-700 tabular-nums">
                  Est. {comparison.hindsightEstimatedMttrMinutes} min
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-violet-700 block">Identified Problem</span>
                <p className="text-[#0F1B33] font-medium mt-0.5 leading-relaxed">
                  {comparison.hindsightDiagnosis}
                </p>
              </div>

              <div>
                <span className="text-[11px] font-medium text-violet-700 block">Recommended Solution</span>
                <p className="text-slate-800 mt-0.5 leading-relaxed">{comparison.hindsightSuggestedFix}</p>
              </div>

              <div className="p-3 bg-white border border-teal-200 rounded-lg flex items-start gap-2 text-teal-900">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{comparison.recalledMemoriesSummary}</p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
