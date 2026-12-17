import React from 'react';
import { Check } from 'lucide-react';

interface WorkflowBannerProps {
  activeStep?: 1 | 2 | 3 | 4 | 5 | 6;
  compact?: boolean;
}

const WORKFLOW_STEPS = [
  { step: 1, label: 'Problem occurs', accent: 'bg-rose-50 text-rose-700 border-rose-200' },
  { step: 2, label: 'System investigates', accent: 'bg-blue-50 text-blue-700 border-blue-200' },
  { step: 3, label: 'Past knowledge checked', accent: 'bg-violet-50 text-violet-700 border-violet-200' },
  { step: 4, label: 'Solution suggested', accent: 'bg-blue-50 text-blue-700 border-blue-200' },
  { step: 5, label: 'Problem resolved', accent: 'bg-teal-50 text-teal-700 border-teal-200' },
  { step: 6, label: 'Knowledge saved', accent: 'bg-violet-50 text-violet-700 border-violet-200' },
] as const;

export const WorkflowBanner: React.FC<WorkflowBannerProps> = ({
  activeStep,
  compact = false,
}) => {
  return (
    <div className={`bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${compact ? 'px-4 py-3.5' : 'px-5 py-4'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-[#0F1B33]">How OpsMemory AI Works</span>
        <span className="text-xs text-slate-500">
          Every fixed problem feeds back into Past Incident Knowledge
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {WORKFLOW_STEPS.map(item => {
          const isCompleted = activeStep !== undefined && item.step < activeStep;
          const isCurrent = activeStep !== undefined && item.step === activeStep;
          const isMemoryStep = item.step === 3 || item.step === 6;

          return (
            <div
              key={item.step}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs transition ${
                isCurrent
                  ? isMemoryStep
                    ? 'bg-violet-50 border-violet-300 text-violet-900 font-semibold'
                    : 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                  : isCompleted
                  ? 'bg-teal-50/70 border-teal-200 text-teal-900 font-medium'
                  : 'bg-slate-50/80 border-slate-200/80 text-slate-600'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? isMemoryStep
                      ? 'bg-violet-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isCompleted
                    ? 'bg-teal-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="w-3 h-3" /> : item.step}
              </span>
              <span className="leading-tight">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
