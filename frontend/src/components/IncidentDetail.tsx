import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  Loader2,
  GitCompare,
  Search,
} from 'lucide-react';
import {
  Incident,
  RecommendedAction,
  EngineerFeedback,
  PostMortem,
  StatelessComparisonResult,
} from '../types';
import { UserProfile } from './LoginPage';
import { HindsightPanel } from './HindsightPanel';
import { DiagnosisSection } from './DiagnosisSection';
import { TimelineStream } from './TimelineStream';
import { ComparisonCard } from './ComparisonCard';
import { ActionApprovalModal } from './ActionApprovalModal';
import { FeedbackModal } from './FeedbackModal';
import { PostMortemModal } from './PostMortemModal';
import { WorkflowBanner } from './WorkflowBanner';
import { SeverityBadge, StatusBadge } from './ui/StatusBadges';
import { api } from '../api/client';

interface IncidentDetailProps {
  incident: Incident;
  onBack: () => void;
  onIncidentUpdated: (updated: Incident) => void;
  onOpenExplorer: () => void;
  currentUser?: UserProfile | null;
}

export const IncidentDetail: React.FC<IncidentDetailProps> = ({
  incident,
  onBack,
  onIncidentUpdated,
  onOpenExplorer,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'causes' | 'actions' | 'health' | 'history'>('causes');
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [selectedAction, setSelectedAction] = useState<RecommendedAction | null>(null);
  const [isApprovalOpen, setIsApprovalOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [currentReport, setCurrentReport] = useState<PostMortem | null>(incident.postMortem || null);

  const [showComparison, setShowComparison] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [comparison, setComparison] = useState<StatelessComparisonResult | null>(null);

  useEffect(() => {
    setComparison(null);
    setCurrentReport(incident.postMortem || null);
    setActiveTab('causes');

    const autoCompare =
      incident.simulationScenarioId === 'scenario-b-db-learned' ||
      incident.simulationScenarioId === 'scenario-c-failed-fix' ||
      incident.memoryMatches.some(m => m.isNegativeExample);

    if (autoCompare && incident.diagnosisCandidates.length > 0) {
      setShowComparison(true);
      setIsComparing(true);
      api
        .compareStateless(incident.id)
        .then(setComparison)
        .catch(console.error)
        .finally(() => setIsComparing(false));
    } else {
      setShowComparison(false);
    }
  }, [incident.id]);

  const handleFindProblem = async () => {
    setIsInvestigating(true);
    try {
      const updated = await api.investigateIncident(incident.id);
      onIncidentUpdated(updated);
      if (showComparison) {
        const comp = await api.compareStateless(updated.id);
        setComparison(comp);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsInvestigating(false);
    }
  };

  const handleToggleCompare = async () => {
    setActiveTab('causes');
    if (showComparison && comparison) {
      setShowComparison(false);
      return;
    }
    setShowComparison(true);
    setIsComparing(true);
    try {
      const result = await api.compareStateless(incident.id);
      setComparison(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsComparing(false);
    }
  };

  const handleApproveAction = async (actionId: string) => {
    const updated = await api.approveAction(incident.id, actionId);
    onIncidentUpdated(updated);
  };

  const handleRejectAction = async (actionId: string, reason: string) => {
    const updated = await api.rejectAction(incident.id, actionId, reason);
    onIncidentUpdated(updated);
  };

  const handleResolve = async (feedback: EngineerFeedback) => {
    const { incident: updated } = await api.resolveIncident(incident.id, feedback);
    onIncidentUpdated(updated);
  };

  const handleOpenReport = async () => {
    try {
      const draft = await api.generatePostMortemDraft(incident.id);
      setCurrentReport(draft);
      setIsReportOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveReport = async (postMortem: PostMortem) => {
    await api.retainPostMortem(postMortem);
    const updated = await api.getIncident(incident.id);
    onIncidentUpdated(updated);
    setCurrentReport(postMortem);
  };

  const isResolved = incident.status === 'resolved';

  const currentWorkflowStep: 1 | 2 | 3 | 4 | 5 | 6 =
    incident.postMortem?.status === 'retained_to_hindsight' || incident.feedback?.retainedToHindsight
      ? 6
      : isResolved
      ? 5
      : incident.diagnosisCandidates.length > 0
      ? 4
      : incident.memoryMatches.length > 0
      ? 3
      : isInvestigating || incident.status === 'investigating'
      ? 2
      : 1;

  return (
    <div className="space-y-6 pb-10">
      <WorkflowBanner activeStep={currentWorkflowStep} compact />

      {/* Incident Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition text-sm font-medium inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Incidents</span>
            </button>
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
            <span className="text-sm text-slate-500 tabular-nums">{incident.id}</span>
            <span className="text-slate-300">•</span>
            <span className="text-sm font-mono px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md">
              {incident.service}
            </span>
            {incident.alertSource && (
              <span className="px-3 py-0.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-full text-xs sm:text-[13px] font-semibold">
                From {incident.alertSource}
              </span>
            )}
          </div>

          {isResolved && incident.recoveryTimeMinutes && (
            <span className="text-sm text-teal-800 font-semibold bg-teal-50 border border-teal-200 px-3 py-1 rounded-full flex items-center gap-1.5 tabular-nums">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>Fixed in {incident.recoveryTimeMinutes}m</span>
            </span>
          )}
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {incident.title}
            </h1>
            <p className="text-base text-slate-600 mt-1.5 max-w-3xl leading-relaxed">
              {incident.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isResolved && (
              <button
                type="button"
                onClick={handleFindProblem}
                disabled={isInvestigating}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold shadow-xs transition flex items-center gap-2 disabled:opacity-50"
              >
                {isInvestigating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>{incident.diagnosisCandidates.length > 0 ? 'Check Again' : 'Find the Problem'}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleCompare}
              disabled={isComparing}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition flex items-center gap-2 ${
                showComparison
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-violet-50/70 text-violet-700 border-violet-200 hover:bg-violet-100/70'
              }`}
            >
              <GitCompare className="w-4 h-4" />
              <span>Compare History</span>
            </button>

            {!isResolved && (
              <button
                type="button"
                onClick={() => setIsFeedbackOpen(true)}
                className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-semibold shadow-xs transition flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Resolved</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenReport}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition flex items-center gap-2"
            >
              <FileText className="w-4 h-4 text-slate-500" />
              <span>{incident.postMortem ? 'View Summary' : 'Create Summary'}</span>
            </button>
          </div>
        </div>

        {/* Focused Sub-Page Tabs */}
        <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-3.5 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('causes')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'causes'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Past Knowledge &amp; Causes ({incident.diagnosisCandidates.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('actions')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'actions'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Recommended Fixes ({incident.recommendedActions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('health')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'health'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            System Health &amp; Logs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'history'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Activity Timeline ({incident.timeline.length})
          </button>
        </div>
      </div>

      {/* Tab 1: Past Knowledge & Causes */}
      {activeTab === 'causes' && (
        <div className="space-y-6">
          {showComparison && <ComparisonCard comparison={comparison} isLoading={isComparing} />}

          <HindsightPanel
            memories={incident.memoryMatches}
            memoryTrace={incident.memoryTrace}
            isInvestigating={isInvestigating}
            onOpenExplorer={onOpenExplorer}
          />

          <DiagnosisSection
            candidates={incident.diagnosisCandidates}
            isInvestigating={isInvestigating}
          />
        </div>
      )}

      {/* Tab 2: Recommended Fixes */}
      {activeTab === 'actions' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-amber-50/45 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Recommended Actions</h2>
                <p className="text-sm text-slate-600">
                  Changes to your live service require your approval before running
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {incident.recommendedActions.length === 0 ? (
              <p className="py-8 text-center text-base text-slate-400">
                Click &ldquo;Find the Problem&rdquo; above to generate suggested steps.
              </p>
            ) : (
              <div className="space-y-4">
                {incident.recommendedActions.map(action => {
                  const isExecuted = action.approvalStatus === 'executed';
                  const isRejected = action.approvalStatus === 'rejected';

                  return (
                    <div
                      key={action.id}
                      className={`p-5 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                        isExecuted
                          ? 'bg-teal-50/40 border-teal-200'
                          : isRejected
                          ? 'bg-slate-50 border-slate-200 opacity-60'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-bold text-slate-900 text-base">{action.title}</span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                            {action.estimatedRisk} risk
                          </span>
                        </div>
                        <p className="text-[15px] text-slate-600 leading-relaxed max-w-3xl">
                          {action.description}
                        </p>

                        {isExecuted && action.executionResult && (
                          <div className="mt-2.5 p-3 bg-white border border-teal-200 rounded-xl text-sm text-teal-900 whitespace-pre-wrap">
                            {action.executionResult.output}
                          </div>
                        )}
                      </div>

                      <div className="shrink-0">
                        {isExecuted ? (
                          <span className="px-4 py-2 bg-teal-100 text-teal-900 text-sm font-semibold rounded-xl inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Done</span>
                          </span>
                        ) : isRejected ? (
                          <span className="px-4 py-2 bg-slate-200 text-slate-700 text-sm font-medium rounded-xl">
                            Skipped
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedAction(action);
                              setIsApprovalOpen(true);
                            }}
                            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition inline-flex items-center gap-2"
                          >
                            <Lock className="w-4 h-4" />
                            <span>Review &amp; Approve</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: System Health & Logs */}
      {activeTab === 'health' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-t-[3px] border-t-blue-600">
              <span className="text-sm text-slate-500 block">Response Time</span>
              <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">{incident.metrics.latencyMs} ms</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-t-[3px] border-t-rose-500">
              <span className="text-sm text-slate-500 block">Failed Requests</span>
              <p className="text-2xl font-bold text-rose-600 mt-1.5 tabular-nums">{incident.metrics.errorRate}%</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-t-[3px] border-t-amber-500">
              <span className="text-sm text-slate-500 block">Database Pool</span>
              <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">{incident.metrics.dbConnectionsPercent}%</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-t-[3px] border-t-violet-500">
              <span className="text-sm text-slate-500 block">CPU Load</span>
              <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">{incident.metrics.cpuPercent}%</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 border-t-[3px] border-t-teal-500">
              <span className="text-sm text-slate-500 block">Memory Used</span>
              <p className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">{incident.metrics.memoryPercent}%</p>
            </div>
          </div>

          {incident.deployment && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">Recent Update: {incident.deployment.version}</h3>
              <p className="text-[15px] text-slate-600">{incident.deployment.description}</p>
              <p className="text-sm text-slate-500 font-mono">
                Changed files: {incident.deployment.changedFiles.join(', ') || 'None listed'}
              </p>
            </div>
          )}

          <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Recorded Error Messages</h3>
              <span className="text-sm text-slate-500 tabular-nums">{incident.logs.length} lines</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm space-y-1.5 overflow-x-auto max-h-80 text-slate-800">
              {incident.logs.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Activity Timeline */}
      {activeTab === 'history' && (
        <TimelineStream timeline={incident.timeline} isInvestigating={isInvestigating} />
      )}

      <ActionApprovalModal
        action={selectedAction}
        isOpen={isApprovalOpen}
        onClose={() => {
          setIsApprovalOpen(false);
          setSelectedAction(null);
        }}
        onApprove={handleApproveAction}
        onReject={handleRejectAction}
      />

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        onSubmit={handleResolve}
        incidentTitle={incident.title}
        defaultEngineerName={currentUser?.name}
      />

      <PostMortemModal
        postMortem={currentReport}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        onRetain={handleSaveReport}
      />
    </div>
  );
};
