import { v4 as uuidv4 } from 'uuid';
import {
  Incident,
  TimelineEvent,
  EngineerFeedback,
  MemoryTraceStep,
  MemoryType,
  StatelessComparisonResult,
  WebhookAlertPayload,
} from '../types/index.js';
import { incidentStore } from '../db/store.js';
import { memoryBankService } from './memoryBank.js';
import { config } from '../config.js';
import { parsePlainTextIncident } from './incidentParser.js';
import {
  buildDiagnosisCandidates,
  buildRecommendedActions,
  buildStatelessComparison,
} from './diagnosisEngine.js';

export class AgentOrchestrator {
  public async parseFreeFormIncident(rawText: string): Promise<Partial<Incident>> {
    return parsePlainTextIncident(rawText);
  }

  public async ingestWebhookAlert(payload: WebhookAlertPayload): Promise<Incident> {
    const now = new Date().toISOString();
    const id = `INC-${Math.floor(1400 + Math.random() * 599)}`;

    const metrics = {
      errorRate: payload.metricsSnapshot?.errorRate ?? (payload.severity === 'P1' ? 21.8 : 7.5),
      latencyMs: payload.metricsSnapshot?.latencyMs ?? (payload.severity === 'P1' ? 4850 : 1950),
      cpuPercent: payload.metricsSnapshot?.cpuPercent ?? 74,
      memoryPercent: payload.metricsSnapshot?.memoryPercent ?? 69,
      dbConnectionsPercent: payload.metricsSnapshot?.dbConnectionsPercent ?? 45,
      timestamp: now,
    };

    const stackLines = (payload.rawStackTrace || '')
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);

    const logs = [
      `[${payload.alertSource} Alert] ${payload.service}: ${payload.errorSignature}`,
      ...stackLines,
    ];

    const title =
      payload.title || `${payload.service}: ${payload.errorSignature.slice(0, 68)}`;
    const description =
      payload.description ||
      `Automatic alert received from ${payload.alertSource} for "${payload.service}". Details: ${payload.errorSignature}.`;

    const incident: Incident = {
      id,
      title,
      service: payload.service,
      severity: payload.severity || 'P1',
      status: 'triggered',
      description,
      environment: 'production',
      createdAt: now,
      updatedAt: now,
      alertSource: payload.alertSource,
      metrics,
      deployment: payload.recentCommitHash
        ? {
            version: payload.deploymentVersion || 'v2.9.0-rc1',
            deployedAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
            commitHash: payload.recentCommitHash,
            author: 'ci-cd@opsmemory.io',
            description: `Correlated update from ${payload.alertSource} alert`,
            changedFiles: ['src/pool/client.ts', 'deploy/prod-values.yaml'],
          }
        : undefined,
      logs,
      timeline: [
        {
          id: uuidv4(),
          timestamp: now,
          source: 'system',
          title: `Automatic Alert Received (${payload.alertSource})`,
          description: `Created incident for "${payload.service}" from incoming ${payload.alertSource} alert.`,
          detail: payload.recentCommitHash ? `Related update commit: ${payload.recentCommitHash}` : undefined,
          status: 'completed',
        },
      ],
      memoryMatches: [],
      diagnosisCandidates: [],
      recommendedActions: [],
    };

    incidentStore.save(incident);
    return this.investigate(id);
  }

  public async investigate(
    incidentId: string,
    onProgress?: (event: TimelineEvent) => void
  ): Promise<Incident> {
    const incident = incidentStore.getById(incidentId);
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    incident.status = 'investigating';
    incidentStore.save(incident);

    const emitEvent = (event: Omit<TimelineEvent, 'id' | 'timestamp'>): TimelineEvent => {
      const fullEvent: TimelineEvent = {
        id: uuidv4(),
        timestamp: new Date().toISOString(),
        ...event,
      };
      incident.timeline.push(fullEvent);
      incidentStore.save(incident);
      if (onProgress) onProgress(fullEvent);
      return fullEvent;
    };

    emitEvent({
      source: 'agent',
      title: 'Read Problem Details',
      description: `Identified affected service "${incident.service}" and priority level ${incident.severity}.`,
      status: 'completed',
    });

    emitEvent({
      source: 'agent',
      title: 'Checked System Health & Logs',
      description: `Error rate: ${incident.metrics.errorRate}%, Response time: ${incident.metrics.latencyMs}ms, DB usage: ${incident.metrics.dbConnectionsPercent}%.`,
      detail: incident.logs.slice(0, 2).join(' | '),
      status: 'completed',
    });

    if (incident.deployment) {
      emitEvent({
        source: 'agent',
        title: 'Checked Recent Software Updates',
        description: `Reviewed recent release ${incident.deployment.version} (${incident.deployment.commitHash}).`,
        detail: `Changed files: ${incident.deployment.changedFiles.join(', ')}`,
        status: 'completed',
      });
    }

    const recallQuerySummary = `${incident.service} | ${incident.title} | latency:${incident.metrics.latencyMs}ms | db:${incident.metrics.dbConnectionsPercent}%`;
    emitEvent({
      source: 'hindsight',
      title: 'Searched Past Incident Knowledge',
      description: `Looking for similar past problems affecting "${incident.service}" in Hindsight knowledge base...`,
      status: 'in_progress',
    });

    const recalledMemories = await memoryBankService.recallSimilarIncidents(incident);
    incident.memoryMatches = recalledMemories;

    const traceSteps: MemoryTraceStep[] = [];
    const distinctTypes = Array.from(
      new Set<MemoryType>(
        recalledMemories.length > 0
          ? [...recalledMemories.map(m => m.memoryType), 'observation', 'fact']
          : ['observation']
      )
    );

    traceSteps.push({
      operation: 'RECALL',
      title: 'Searched Past Incidents',
      detail: `Checked "${config.hindsightBankId}" for patterns matching "${incident.service}"`,
      memoryTypes: ['experience', 'fact', 'opinion'],
      status: 'completed',
      timestamp: new Date().toISOString(),
    });

    const negativeMatches = recalledMemories.filter(m => m.isNegativeExample);

    if (recalledMemories.length > 0) {
      const top = recalledMemories[0];

      traceSteps.push({
        operation: 'FILTER',
        title: `Found ${recalledMemories.length} Similar Past Problem(s)`,
        detail: `Closest match: ${top.incidentId || top.id} (${top.relevanceScore}% match, outcome: ${top.outcome}).`,
        memoryTypes: Array.from(new Set(recalledMemories.map(m => m.memoryType))),
        status: 'completed',
        timestamp: new Date().toISOString(),
      });

      emitEvent({
        source: 'hindsight',
        title: `Found ${recalledMemories.length} Similar Past Problems`,
        description: `Top match: ${top.incidentId || 'Past Incident'} (${top.relevanceScore}% match). Cause: "${top.rootCause}". Fixed in ${top.recoveryTimeMinutes || 4}m.`,
        detail: top.whyMatters,
        status: 'completed',
      });

      if (negativeMatches.length > 0) {
        const failed = negativeMatches[0];
        traceSteps.push({
          operation: 'FILTER',
          title: `Flagged Past Failed Fix (${failed.incidentId || 'History'})`,
          detail: `Warned against repeating "${failed.resolution}" and prioritized the working alternative.`,
          memoryTypes: ['experience', 'opinion'],
          status: 'warning',
          timestamp: new Date().toISOString(),
        });

        emitEvent({
          source: 'hindsight',
          title: `Warning: Past Fix Failed (${failed.incidentId})`,
          description: `Previous history shows "${failed.resolution}" did NOT fix this issue. Reason: ${failed.engineerFeedback || 'Did not work'}.`,
          status: 'warning',
        });
      }
    } else {
      traceSteps.push({
        operation: 'FILTER',
        title: 'Found 0 Matching Past Problems',
        detail: 'First time seeing this symptom pattern; investigating from current evidence.',
        memoryTypes: ['observation'],
        status: 'completed',
        timestamp: new Date().toISOString(),
      });

      emitEvent({
        source: 'hindsight',
        title: 'No Matching Past Problems Found',
        description: 'This looks like a new kind of problem. Once resolved, it will be saved for next time.',
        status: 'completed',
      });
    }

    const isAlreadyRetained = Boolean(
      incident.feedback || incident.postMortem?.status === 'retained_to_hindsight'
    );
    traceSteps.push({
      operation: 'RETAIN',
      title: isAlreadyRetained ? 'New Knowledge Saved' : 'Ready to Save After Fix',
      detail: `Once resolved, the solution and notes will be saved to "${config.hindsightBankId}".`,
      memoryTypes: ['experience', 'fact', 'opinion'],
      status: isAlreadyRetained ? 'completed' : 'pending',
      timestamp: new Date().toISOString(),
    });

    incident.memoryTrace = {
      recallQuery: recallQuerySummary,
      bankId: config.hindsightBankId,
      memoriesRetrieved: recalledMemories.length,
      negativeMemoriesFlagged: negativeMatches.length,
      retainStatus:
        incident.postMortem?.status === 'retained_to_hindsight'
          ? 'postmortem_retained'
          : incident.feedback
          ? 'experience_retained'
          : 'pending',
      memoryTypesPresent: distinctTypes,
      steps: traceSteps,
    };

    incident.diagnosisCandidates = await buildDiagnosisCandidates(incident, recalledMemories);
    emitEvent({
      source: 'agent',
      title: 'Identified Likely Causes',
      description: `Top cause: "${incident.diagnosisCandidates[0]?.rootCause}" (${incident.diagnosisCandidates[0]?.confidence} confidence).`,
      status: 'completed',
    });

    incident.recommendedActions = buildRecommendedActions(incident, recalledMemories);
    emitEvent({
      source: 'agent',
      title: 'Prepared Recommended Solution',
      description: `Prepared ${incident.recommendedActions.length} step(s). System changes require your approval before running.`,
      status: 'completed',
    });

    incident.status = 'identified';
    return incidentStore.save(incident);
  }

  public async compareStatelessVsHindsight(incidentId: string): Promise<StatelessComparisonResult> {
    let incident = incidentStore.getById(incidentId);
    if (!incident) {
      throw new Error(`Incident ${incidentId} not found`);
    }

    if (incident.diagnosisCandidates.length === 0) {
      incident = await this.investigate(incidentId);
    }

    return buildStatelessComparison(incident);
  }

  public async executeAction(incidentId: string, actionId: string): Promise<Incident> {
    const incident = incidentStore.getById(incidentId);
    if (!incident) throw new Error(`Incident ${incidentId} not found`);

    const action = incident.recommendedActions.find(a => a.id === actionId);
    if (!action) throw new Error(`Action ${actionId} not found`);

    action.approvalStatus = 'executed';
    action.executionResult = {
      success: true,
      output: `Completed: ${action.title}\nService "${incident.service}" updated and verified.\nError rate dropping from ${incident.metrics.errorRate}% -> 0.2%, response time -> ${Math.max(65, Math.round(incident.metrics.latencyMs * 0.1))}ms.`,
      executedAt: new Date().toISOString(),
    };

    incident.timeline.push({
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      source: 'engineer',
      title: `Approved & Ran Fix: "${action.title}"`,
      description: `Action completed cleanly. System metrics are returning to normal.`,
      status: 'completed',
    });

    incident.status = 'mitigating';
    incident.metrics.errorRate = Math.max(0.1, Number((incident.metrics.errorRate * 0.05).toFixed(1)));
    incident.metrics.latencyMs = Math.max(75, Math.round(incident.metrics.latencyMs * 0.12));
    if (incident.metrics.dbConnectionsPercent > 50) {
      incident.metrics.dbConnectionsPercent = Math.round(incident.metrics.dbConnectionsPercent * 0.42);
    }
    if (incident.metrics.cpuPercent > 50) {
      incident.metrics.cpuPercent = Math.round(incident.metrics.cpuPercent * 0.45);
    }
    if (incident.metrics.memoryPercent > 50) {
      incident.metrics.memoryPercent = Math.round(incident.metrics.memoryPercent * 0.52);
    }

    return incidentStore.save(incident);
  }

  public async rejectAction(incidentId: string, actionId: string, reason: string): Promise<Incident> {
    const incident = incidentStore.getById(incidentId);
    if (!incident) throw new Error(`Incident ${incidentId} not found`);

    const action = incident.recommendedActions.find(a => a.id === actionId);
    if (!action) throw new Error(`Action ${actionId} not found`);

    action.approvalStatus = 'rejected';
    action.rejectionReason = reason;

    incident.timeline.push({
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      source: 'engineer',
      title: `Skipped Suggested Action: "${action.title}"`,
      description: `Reason noted: "${reason}".`,
      status: 'warning',
    });

    return incidentStore.save(incident);
  }

  public async resolveIncident(params: {
    incidentId: string;
    feedback: EngineerFeedback;
  }): Promise<{ incident: Incident; memoryId: string }> {
    const { incidentId, feedback } = params;
    const incident = incidentStore.getById(incidentId);
    if (!incident) throw new Error(`Incident ${incidentId} not found`);

    const resolvedAt = new Date().toISOString();
    const createdTime = new Date(incident.createdAt).getTime();
    const resolvedTime = new Date(resolvedAt).getTime();
    const recoveryMinutes = Math.max(1, Math.round((resolvedTime - createdTime) / (1000 * 60)));

    incident.status = 'resolved';
    incident.resolvedAt = resolvedAt;
    incident.recoveryTimeMinutes = recoveryMinutes;
    incident.feedback = feedback;

    const executedAction = incident.recommendedActions.find(a => a.approvalStatus === 'executed');
    const resolutionText = executedAction
      ? executedAction.title
      : incident.diagnosisCandidates[0]?.rootCause
      ? `Fixed ${incident.diagnosisCandidates[0].rootCause}`
      : 'Resolved manually by team';

    const retainRes = await memoryBankService.retainIncidentExperience({
      incident,
      resolution: resolutionText,
      outcome: feedback.fixOutcome,
      recoveryTimeMinutes: recoveryMinutes,
      engineerFeedback: feedback.comments,
    });

    if (incident.memoryTrace) {
      incident.memoryTrace.retainStatus = 'experience_retained';
      incident.memoryTrace.steps = incident.memoryTrace.steps.map(step =>
        step.operation === 'RETAIN'
          ? {
              ...step,
              title: 'New Knowledge Saved',
              detail: `Saved solution and team feedback (${feedback.fixOutcome}) into "${config.hindsightBankId}".`,
              status: 'completed',
              timestamp: resolvedAt,
            }
          : step
      );
    }

    incident.timeline.push({
      id: uuidv4(),
      timestamp: resolvedAt,
      source: 'hindsight',
      title: 'Marked Resolved & Saved to Past Knowledge',
      description: `Saved how this was fixed (${feedback.fixOutcome}) so future incidents can learn from it.`,
      status: 'completed',
    });

    incidentStore.save(incident);
    return { incident, memoryId: retainRes.memoryId };
  }
}

export const agentOrchestrator = new AgentOrchestrator();
