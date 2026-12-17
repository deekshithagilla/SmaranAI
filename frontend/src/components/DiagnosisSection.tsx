import React from 'react';
import { AlertCircle, CheckCircle2, ArrowRight, Stethoscope } from 'lucide-react';
import { DiagnosisCandidate } from '../types';

interface DiagnosisSectionProps {
  candidates: DiagnosisCandidate[];
  isInvestigating?: boolean;
}

export const DiagnosisSection: React.FC<DiagnosisSectionProps> = ({
  candidates,
  isInvestigating = false,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-blue-50/45 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
          <Stethoscope className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Likely Causes</h2>
          <p className="text-sm text-slate-600">
            Ranked explanations based on system health and similar past problems
          </p>
        </div>
      </div>

      <div className="p-6">
        {isInvestigating ? (
          <div className="py-8 text-center text-base text-slate-500">
            Checking symptoms and comparing with past incidents...
          </div>
        ) : candidates.length === 0 ? (
          <div className="py-8 text-center text-base text-slate-400">
            Click &ldquo;Find the Problem&rdquo; above to analyze what went wrong.
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map(cand => {
              const isTop = cand.rank === 1;
              return (
                <div
                  key={cand.id}
                  className={`p-5 rounded-xl border space-y-3.5 ${
                    isTop ? 'bg-blue-50/30 border-blue-200' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full text-sm font-bold flex items-center justify-center ${
                          isTop ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {cand.rank}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">{cand.rootCause}</h3>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-semibold border ${
                        cand.confidence === 'High'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : cand.confidence === 'Medium'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {cand.confidence} confidence
                    </span>
                  </div>

                  <p className="text-[15px] text-slate-700 leading-relaxed">{cand.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="font-semibold text-slate-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-teal-600" />
                        <span>Clues observed</span>
                      </span>
                      <ul className="space-y-1.5 text-slate-600">
                        {cand.supportingEvidence.map((ev, i) => (
                          <li key={i}>• {ev}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                      <span className="font-semibold text-slate-900 block">How to double-check</span>
                      <ul className="space-y-1.5 text-slate-600">
                        {cand.recommendedVerification.map((v, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <ArrowRight className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                            <span>{v}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {cand.contradictoryEvidence && cand.contradictoryEvidence.length > 0 && (
                    <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900 flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{cand.contradictoryEvidence.join('; ')}</span>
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
