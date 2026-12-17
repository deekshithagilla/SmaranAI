import React, { useEffect, useState } from 'react';
import { Incident, SimulationScenario } from '../types';
import { api } from '../api/client';
import {
  Play,
  CheckCircle2,
  History,
  Sparkles,
  FlaskConical,
} from 'lucide-react';

interface SimulationLauncherProps {
  onScenarioLaunched: (incident: Incident) => void;
}

export const SimulationLauncher: React.FC<SimulationLauncherProps> = ({
  onScenarioLaunched,
}) => {
  const [scenarios, setScenarios] = useState<SimulationScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningScenarioId, setRunningScenarioId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadScenarios = async () => {
      try {
        const list = await api.getScenarios();
        setScenarios(list);
      } catch (err: any) {
        setError(err.message || 'Could not load sample problems.');
      } finally {
        setLoading(false);
      }
    };
    loadScenarios();
  }, []);

  const handleLaunchScenario = async (scenarioId: string) => {
    setRunningScenarioId(scenarioId);
    setError(null);
    try {
      const incident = await api.launchScenario(scenarioId);
      onScenarioLaunched(incident);
    } catch (err: any) {
      setError(err.message || 'Failed to start sample problem.');
    } finally {
      setRunningScenarioId(null);
    }
  };

  const learningScenarios = scenarios.filter((s) => s.category === 'core_demo');
  const commonFailureScenarios = scenarios.filter((s) => s.category === 'system_failures');

  return (
    <div className="space-y-7 pb-8">
      {/* Page Hero Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs bg-gradient-to-br from-blue-50/50 via-white to-teal-50/40 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs sm:text-[13px] font-semibold w-fit">
          <FlaskConical className="w-3.5 h-3.5" />
          Interactive Testing Studio
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Sample Problems
        </h1>
        <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
          Launch realistic incidents to see how SmaranAI investigates fresh issues, recalls proven past fixes, and warns against past mistakes.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Guided Demo Scenarios */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Guided Demo Scenarios (Recommended)
          </h2>
          <p className="text-base text-slate-600 mt-0.5">
            Run any scenario below to open its dedicated investigation page immediately.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-base text-slate-500">
            Loading sample problems...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {learningScenarios.map((scenario) => {
              const isRunning = runningScenarioId === scenario.id;
              const isAvoidMistake = scenario.id === 'scenario-c-failed-fix';

              return (
                <div
                  key={scenario.id}
                  className={`bg-white rounded-2xl border p-6 shadow-xs flex flex-col justify-between gap-5 border-t-[3px] ${
                    isAvoidMistake
                      ? 'border-slate-200 border-t-amber-500'
                      : scenario.hasPriorMemory
                      ? 'border-slate-200 border-t-teal-500'
                      : 'border-slate-200 border-t-blue-600'
                  }`}
                >
                  <div className="space-y-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1 rounded-full border ${
                        isAvoidMistake
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : scenario.hasPriorMemory
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {scenario.hasPriorMemory ? (
                        <History className="w-3.5 h-3.5" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      {scenario.badge}
                    </span>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug">
                      {scenario.name}
                    </h3>
                    <p className="text-[15px] text-slate-600 leading-relaxed">
                      {scenario.description}
                    </p>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                        What to look for
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {scenario.learningPoint}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchScenario(scenario.id)}
                    disabled={!!runningScenarioId}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl shadow-xs transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    {isRunning ? 'Starting...' : 'Run Sample Problem'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Other Realistic Problems */}
      {commonFailureScenarios.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Other Realistic Problems</h2>
            <p className="text-base text-slate-600 mt-0.5">
              Additional everyday software issues ready to test.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {commonFailureScenarios.map((scenario) => {
              const isRunning = runningScenarioId === scenario.id;
              return (
                <div
                  key={scenario.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {scenario.badge}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">{scenario.name}</h3>
                    <p className="text-[15px] text-slate-600 leading-relaxed">
                      {scenario.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLaunchScenario(scenario.id)}
                    disabled={!!runningScenarioId}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors"
                  >
                    <Play className="w-4 h-4 text-blue-600" />
                    {isRunning ? 'Starting...' : 'Run Sample'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
