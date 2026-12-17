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
  const [activeTab, setActiveTab] = useState<'solution' | 'health' | 'history'>('solution');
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
    <div className="space-y-6 pb-12">
      <WorkflowBanner activeStep={currentWorkflowStep} compact />

      {/* Incident Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className="p-1.5 text-slate-500 hover:text-[#0F1B33] hover:bg-slate-100 rounded-lg border border-slate-200 transition"
              title="Back to Overview"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
            <span className="text-xs text-slate-500 tabular-nums">{incident.id}</span>
            <span className="text-slate-300">•</span>
            <span className="text-xs font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
              {incident.service}
            </span>
            {incident.alertSource && (
              <span className="px-2.5 py-0.5 bg-violet-50 text-violet-700 border border-violet-200 rounded-full text-xs font-medium">
                From {incident.alertSource}
              </span>
            )}
          </div>

          {isResolved && incident.recoveryTimeMinutes && (
            <span className="text-xs text-teal-800 font-medium bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              <span>Fixed in {incident.recoveryTimeMinutes}m</span>
            </span>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#0F1B33] tracking-tight">{incident.title}</h1>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl leading-relaxed">
              {incident.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isResolved && (
              <button
                type="button"
                onClick={handleFindProblem}
                disabled={isInvestigating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {isInvestigating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>{incident.diagnosisCandidates.length > 0 ? 'Check Again' : 'Find the Problem'}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleCompare}
              disabled={isComparing}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition flex items-center gap-1.5 ${
                showComparison
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-violet-50/70 text-violet-700 border-violet-200 hover:bg-violet-100/70'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Compare With vs. Without History</span>
            </button>

            {!isResolved && (
              <button
                type="button"
                onClick={() => setIsFeedbackOpen(true)}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Resolved</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenReport}
              className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-medium transition flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>{incident.postMortem ? 'View Summary' : 'Create Summary'}</span>
            </button>
          </div>
        </div>

        {/* Clean Tabs */}
        <div className="flex gap-6 border-t border-slate-100 pt-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('solution')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'solution'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-[#0F1B33]'
            }`}
          >
            Problem &amp; Suggested Fix
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('health')}
            className={`pb-2 border-b-2 transition ${
              activeTab === 'health'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-[#0F1B33]'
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
                : 'border-transparent text-slate-500 hover:text-[#0F1B33]'
            }`}
          >
            Activity History ({incident.timeline.length})
          </button>
        </div>
      </div>

      {/* Tab 1 */}
      {activeTab === 'solution' && (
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

          {/* Recommended Actions */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 bg-amber-50/45 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#0F1B33]">Recommended Actions</h2>
                  <p className="text-xs text-slate-600">
                    Changes to your live service require your approval before running
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5">
              {incident.recommendedActions.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  Click &ldquo;Find the Problem&rdquo; above to generate suggested steps.
                </p>
              ) : (
                <div className="space-y-3">
                  {incident.recommendedActions.map(action => {
                    const isExecuted = action.approvalStatus === 'executed';
                    const isRejected = action.approvalStatus === 'rejected';

                    return (
                      <div
                        key={action.id}
                        className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs ${
                          isExecuted
                            ? 'bg-teal-50/40 border-teal-200'
                            : isRejected
                            ? 'bg-slate-50 border-slate-200 opacity-60'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#0F1B33] text-sm">{action.title}</span>
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                              {action.estimatedRisk} risk
                            </span>
                          </div>
                          <p className="text-slate-600 leading-relaxed max-w-3xl">{action.description}</p>

                          {isExecuted && action.executionResult && (
                            <div className="mt-2 p-2.5 bg-white border border-teal-200 rounded-lg text-teal-900 whitespace-pre-wrap">
                              {action.executionResult.output}
                            </div>
                          )}
                        </div>

                        <div className="shrink-0">
                          {isExecuted ? (
                            <span className="px-3 py-1.5 bg-teal-100 text-teal-900 font-semibold rounded-lg inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Done</span>
                            </span>
                          ) : isRejected ? (
                            <span className="px-3 py-1.5 bg-slate-200 text-slate-700 font-medium rounded-lg">
                              Skipped
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedAction(action);
                                setIsApprovalOpen(true);
                              }}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition inline-flex items-center gap-1.5"
                            >
                              <Lock className="w-3.5 h-3.5" />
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

          <TimelineStream timeline={incident.timeline} isInvestigating={isInvestigating} />
        </div>
      )}

      {/* Tab 2 */}
      {activeTab === 'health' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div className="bg-white p-4 rounded-xl border border-slate-200 border-t-2 border-t-blue-600">
              <span className="text-slate-500 block">Response Time</span>
              <p className="text-lg font-bold text-[#0F1B33] mt-1 tabular-nums">{incident.metrics.latencyMs} ms</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 border-t-2 border-t-rose-500">
              <span className="text-slate-500 block">Failed Requests</span>
              <p className="text-lg font-bold text-rose-600 mt-1 tabular-nums">{incident.metrics.errorRate}%</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 border-t-2 border-t-amber-500">
              <span className="text-slate-500 block">Database Pool Used</span>
              <p className="text-lg font-bold text-[#0F1B33] mt-1 tabular-nums">{incident.metrics.dbConnectionsPercent}%</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 border-t-2 border-t-violet-500">
              <span className="text-slate-500 block">CPU Load</span>
              <p className="text-lg font-bold text-[#0F1B33] mt-1 tabular-nums">{incident.metrics.cpuPercent}%</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 border-t-2 border-t-teal-500">
              <span className="text-slate-500 block">Memory Used</span>
              <p className="text-lg font-bold text-[#0F1B33] mt-1 tabular-nums">{incident.metrics.memoryPercent}%</p>
            </div>
          </div>

          {incident.deployment && (
            <div className="bg-white p-5 rounded-xl border border-slate-200 text-xs space-y-1.5">
              <h3 className="font-semibold text-[#0F1B33]">Recent Update: {incident.deployment.version}</h3>
              <p className="text-slate-600">{incident.deployment.description}</p>
              <p className="text-slate-500 font-mono">
                Changed files: {incident.deployment.changedFiles.join(', ') || 'None listed'}
              </p>
            </div>
          )}

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-semibold text-[#0F1B33]">Recorded Error Messages</h3>
              <span className="text-slate-500 tabular-nums">{incident.logs.length} lines</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs space-y-1.5 overflow-x-auto max-h-80 text-slate-800">
              {incident.logs.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3 */}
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
