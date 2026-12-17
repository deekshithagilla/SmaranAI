import React, { useState } from 'react';
import {
  AlertCircle,
  Search,
  CheckCircle2,
  BookmarkCheck,
  Sparkles,
  Clock,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';

interface LearningLoopViewProps {
  onNavigate?: (tab: 'dashboard' | 'memory' | 'learning' | 'simulator') => void;
}

const LEARNING_STEPS = [
  {
    step: 1,
    title: 'A new problem occurs',
    description: 'Someone reports an issue or an automatic alert detects slow responses or errors.',
    icon: AlertCircle,
    badgeClass: 'bg-rose-600 text-white',
    tintClass: 'bg-rose-50/45 border-rose-200/80',
  },
  {
    step: 2,
    title: 'The system investigates it',
    description: 'SmaranAI inspects symptoms, health metrics, recent updates, and logs.',
    icon: Search,
    badgeClass: 'bg-blue-600 text-white',
    tintClass: 'bg-blue-50/45 border-blue-200/80',
  },
  {
    step: 3,
    title: 'The problem gets resolved',
    description: 'Your team reviews the suggested fix, approves it safely, and restores service.',
    icon: CheckCircle2,
    badgeClass: 'bg-teal-600 text-white',
    tintClass: 'bg-teal-50/45 border-teal-200/80',
  },
  {
    step: 4,
    title: 'The solution is saved',
    description: 'Root cause and whether each fix worked or failed are stored permanently.',
    icon: BookmarkCheck,
    badgeClass: 'bg-violet-600 text-white',
    tintClass: 'bg-violet-50/45 border-violet-200/80',
  },
  {
    step: 5,
    title: 'Future issues resolve faster',
    description: 'Next time similar symptoms appear, SmaranAI surfaces the proven solution first.',
    icon: Sparkles,
    badgeClass: 'bg-slate-900 text-white',
    tintClass: 'bg-slate-50 border-slate-200',
  },
];

const PAYMENT_EXAMPLE_STAGES = [
  {
    id: 'day1',
    label: 'First Time',
    badge: 'No Past History Yet',
    badgeClass: 'bg-slate-100 text-slate-700 border border-slate-200',
    title: 'Day 1: Payment service slows down after an update',
    timeTaken: '22 minutes to resolve',
    situation:
      'Customers report slow checkout (nearly 5 seconds per request). SmaranAI searches past knowledge, finds no previous match, and runs a full check of system metrics.',
    outcome:
      'It identifies that database connections reached 98%. The engineer increases the connection limit from 100 to 150, confirms checkout recovers, and saves the summary.',
    memoryCreated: 'Saved: "Payment slowdown + 98% database connections fixed by raising limit to 150."',
  },
  {
    id: 'day18',
    label: 'Second Time',
    badge: 'Past Knowledge Used',
    badgeClass: 'bg-teal-50 text-teal-800 border border-teal-200',
    title: 'Day 18: Similar payment slowdown returns',
    timeTaken: '4 minutes to resolve',
    situation:
      'Checkout slows down again with high database connection usage. Before anyone starts guessing, SmaranAI immediately recognizes the same pattern from Day 1.',
    outcome:
      'SmaranAI highlights the earlier incident, reminds the team what worked in 4 minutes last time, and prioritizes the right fix right away.',
    memoryCreated: 'Time saved: ~18 minutes of manual log digging skipped.',
  },
  {
    id: 'day35',
    label: 'Avoiding Mistakes',
    badge: 'Failed Fix Avoided',
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
    title: 'Day 35: Slow checkout caused by a different bottleneck',
    timeTaken: 'Prevented wasted effort',
    situation:
      'A previous incident proved that raising database connections does NOT help when cache storage is overloaded. SmaranAI remembers both successes and failures.',
    outcome:
      'Instead of repeating a fix that failed earlier, SmaranAI warns the team not to touch the database limit and points directly to checking cache timeouts.',
    memoryCreated: 'Result: Avoided repeating a mistake that previously failed.',
  },
];

export const LearningLoopView: React.FC<LearningLoopViewProps> = ({ onNavigate }) => {
  const [activeStageId, setActiveStageId] = useState<string>('day1');

  const activeStage =
    PAYMENT_EXAMPLE_STAGES.find((stage) => stage.id === activeStageId) ||
    PAYMENT_EXAMPLE_STAGES[0];

  return (
    <div className="space-y-7 pb-8">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 bg-gradient-to-r from-violet-50/60 via-white to-teal-50/50 shadow-xs space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-xs sm:text-[13px] font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Compounding Intelligence
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          How SmaranAI Learns
        </h1>
        <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
          Unlike regular tools that start from zero every time, SmaranAI remembers every resolved problem so future fixes take minutes instead of hours.
        </p>
      </div>

      {/* 5-Step Progression */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Five steps from problem to lasting team knowledge
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {LEARNING_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className={`relative rounded-xl border p-4 flex flex-col ${item.tintClass}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${item.badgeClass}`}
                  >
                    {item.step}
                  </span>
                  <Icon className="w-4 h-4 text-slate-500" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                {idx < LEARNING_STEPS.length - 1 && (
                  <ArrowRight className="hidden md:block w-5 h-5 text-slate-400 absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-0.5 border border-slate-200" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Realistic Example Walkthrough */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Real-world example: Payment service slowing down
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Click each stage below to see how SmaranAI improves over time.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70">
            {PAYMENT_EXAMPLE_STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageId(stage.id)}
                className={`px-3.5 py-2 text-sm font-semibold rounded-lg transition-all ${
                  activeStageId === stage.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-50/80 rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`text-[13px] font-semibold px-3 py-1 rounded-full ${activeStage.badgeClass}`}>
                {activeStage.badge}
              </span>
              <h3 className="text-lg font-bold text-slate-900">{activeStage.title}</h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 bg-white px-3.5 py-1 rounded-full border border-blue-200">
              <Clock className="w-4 h-4 text-blue-600" />
              {activeStage.timeTaken}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                What happens
              </p>
              <p className="text-[15px] text-slate-700 leading-relaxed">{activeStage.situation}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-700 mb-1.5">
                How SmaranAI helps
              </p>
              <p className="text-[15px] text-slate-800 leading-relaxed">{activeStage.outcome}</p>
            </div>
          </div>

          <div
            className={`flex items-start gap-2.5 rounded-xl px-4 py-3.5 border ${
              activeStage.id === 'day35'
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-violet-50 border-violet-200 text-violet-950'
            }`}
          >
            {activeStage.id === 'day35' ? (
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <BookmarkCheck className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
            )}
            <p className="text-sm font-semibold">{activeStage.memoryCreated}</p>
          </div>
        </div>
      </div>

      {/* Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-2.5">
            Without SmaranAI (Every issue starts fresh)
          </h3>
          <ul className="space-y-2 text-[15px] text-slate-600">
            <li>• Engineers search old chat messages or guess causes</li>
            <li>• Fixes that previously failed might be tried again by mistake</li>
            <li>• Knowledge leaves when team members change projects</li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-violet-50/60 to-teal-50/50 rounded-2xl border border-violet-200 p-6 shadow-xs">
          <h3 className="text-base font-bold text-violet-950 mb-2.5">
            With SmaranAI (Gets smarter over time)
          </h3>
          <ul className="space-y-2 text-[15px] text-slate-800">
            <li>• Similar past incidents appear immediately when a problem starts</li>
            <li>• Warns your team away from fixes that failed before</li>
            <li>• Turns every solved incident into reusable guidance</li>
          </ul>
        </div>
      </div>

      {onNavigate && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">See it in action</h3>
            <p className="text-sm text-slate-600 mt-0.5">
              Run a guided sample problem to compare answers with and without past knowledge.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('memory')}
              className="px-4 py-2.5 text-sm font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-xl transition-colors"
            >
              Browse Past Knowledge
            </button>
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
            >
              Try Sample Problems
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
