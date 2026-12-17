import React from 'react';
import { Check } from 'lucide-react';

interface WorkflowBannerProps {
  activeStep?: 1 | 2 | 3 | 4 | 5 | 6;
  compact?: boolean;
}

const WORKFLOW_STEPS = [
  { step: 1, label: 'Problem occurs' },
  { step: 2, label: 'System investigates' },
  { step: 3, label: 'Past knowledge checked' },
  { step: 4, label: 'Solution suggested' },
  { step: 5, label: 'Problem resolved' },
  { step: 6, label: 'Knowledge saved' },
] as const;

export const WorkflowBanner: React.FC<WorkflowBannerProps> = ({
  activeStep,
  compact = false,
}) => {
  return (
    <div className={`bg-white border border-slate-200 rounded-2xl shadow-xs ${compact ? 'px-5 py-4' : 'px-6 py-5'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-sm font-semibold text-slate-900">Investigation Workflow</span>
        <span className="text-sm text-slate-500">
          Every resolved issue adds to your team&apos;s permanent memory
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
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm transition ${
                isCurrent
                  ? isMemoryStep
                    ? 'bg-violet-50 border-violet-300 text-violet-950 font-semibold'
                    : 'bg-blue-50 border-blue-300 text-blue-950 font-semibold'
                  : isCompleted
                  ? 'bg-teal-50/70 border-teal-200 text-teal-900 font-medium'
                  : 'bg-slate-50 border-slate-200/80 text-slate-600'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? isMemoryStep
                      ? 'bg-violet-600 text-white'
                      : 'bg-blue-600 text-white'
                    : isCompleted
                    ? 'bg-teal-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : item.step}
              </span>
              <span className="leading-snug">{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
