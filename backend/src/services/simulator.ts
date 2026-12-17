import { v4 as uuidv4 } from 'uuid';
import { Incident } from '../types/index.js';
import { incidentStore } from '../db/store.js';

export interface SimulationScenario {
  id: string;
  name: string;
  category: 'core_demo' | 'system_failures';
  badge: string;
  description: string;
  learningPoint: string;
  initialIncident: Partial<Incident>;
  hasPriorMemory: boolean;
  priorMemoryId?: string;
}

export const SCENARIOS: SimulationScenario[] = [
  {
    id: 'scenario-a-db-first',
    name: '1. Slow Payment Service — First Time Seen',
    category: 'core_demo',
    badge: 'No Past History',
    description: 'The payment service suddenly slows down during high traffic. There are no matching past incidents saved yet.',
    learningPoint: 'Shows how the system investigates from scratch using current logs and health numbers.',
    hasPriorMemory: false,
    initialIncident: {
      title: 'Payment service timing out during traffic spike',
      service: 'payments-api',
      severity: 'P1',
      description: 'A surge in checkout requests caused payment response time to jump to 4.8 seconds with 19.8% failing requests.',
      environment: 'production',
      metrics: {
        errorRate: 19.8,
        latencyMs: 4800,
        cpuPercent: 72,
        memoryPercent: 64,
        dbConnectionsPercent: 96,
        timestamp: new Date().toISOString(),
      },
      logs: [
        '[WARN] payments-api: Database connection pool is 96% full (96/100 connections used)',
        '[ERROR] payments-api: Timed out waiting for a free database connection from pool "pg-pool-main"',
        '[FATAL] payments-api: Request failed with 504 timeout on POST /v1/charges',
      ],
      deployment: {
        version: 'v2.8.0',
        deployedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        commitHash: '3a8f1b2',
        author: 'team@opsmemory.io',
        description: 'Routine scheduled update',
        changedFiles: ['config/production.json'],
      },
    },
  },
  {
    id: 'scenario-b-db-learned',
    name: '2. Slow Payment Service — Matches Past Fix',
    category: 'core_demo',
    badge: 'Uses Past Knowledge',
    description: 'The same payment slowdown happens again weeks later. The system checks past knowledge and finds the earlier solution right away.',
    learningPoint: 'Demonstrates how saved history cuts fix time by recognizing the exact same database limit issue.',
    hasPriorMemory: true,
    priorMemoryId: 'INC-1042',
    initialIncident: {
      title: 'Payment service slow and running out of database connections',
      service: 'payments-api',
      severity: 'P1',
      description: 'Response time jumped to 5.1 seconds and database connections hit 98% during a flash sale — matching Past Incident INC-1042.',
      environment: 'production',
      metrics: {
        errorRate: 22.1,
        latencyMs: 5120,
        cpuPercent: 76,
        memoryPercent: 67,
        dbConnectionsPercent: 98,
        timestamp: new Date().toISOString(),
      },
      logs: [
        '[WARN] payments-api: Database connection pool is 98% full (98/100 connections used)',
        '[ERROR] payments-api: Timed out waiting for a database connection on pg-pool-main',
        '[FATAL] payments-api: Request failed with 504 timeout on checkout',
      ],
    },
  },
  {
    id: 'scenario-c-failed-fix',
    name: '3. Cache Slowdown — Avoids a Past Mistake',
    category: 'core_demo',
    badge: 'Avoids Failed Fix',
    description: 'Payment requests slow down and database connections hit 88%. Past knowledge warns that scaling the database pool previously FAILED here because Redis cache was stuck.',
    learningPoint: 'Shows that the system remembers what did NOT work, steering the user away from repeating a bad fix.',
    hasPriorMemory: true,
    priorMemoryId: 'INC-1098',
    initialIncident: {
      title: 'Payment checkout slowdown with cache timeouts',
      service: 'payments-api',
      severity: 'P1',
      description: 'Response time reached 4.3 seconds and DB usage is 88%, while cache (Redis) timeout warnings are appearing in logs.',
      environment: 'production',
      metrics: {
        errorRate: 15.6,
        latencyMs: 4320,
        cpuPercent: 84,
        memoryPercent: 71,
        dbConnectionsPercent: 88,
        timestamp: new Date().toISOString(),
      },
      logs: [
        '[WARN] payments-api: RedisClientTimeout: connection to cache server timed out after 5000ms',
        '[ERROR] payments-api: Cache misses sending extra traffic directly to the database',
        '[WARN] payments-api: Database connection usage climbed to 88/100 because of cache bypass',
      ],
    },
  },
  {
    id: 'scenario-redis-timeout',
    name: 'Cache Server Unreachable Under High Load',
    category: 'system_failures',
    badge: 'Cache Issue',
    description: 'A primary cache server stops responding under heavy load, causing error rates across dependent services.',
    learningPoint: 'Identifies cache cluster connection failures and recommends restarting the cache service.',
    hasPriorMemory: false,
    initialIncident: {
      title: 'Cache server unresponsive and timing out',
      service: 'cache-cluster',
      severity: 'P1',
      description: 'The main cache server stopped responding to requests, dropping cache hit rate from 99% to 41%.',
      environment: 'production',
      metrics: {
        errorRate: 28.4,
        latencyMs: 3890,
        cpuPercent: 98,
        memoryPercent: 89,
        dbConnectionsPercent: 92,
        timestamp: new Date().toISOString(),
      },
      logs: [
        '[FATAL] redis-sentinel: Main cache node failed health check for 15 seconds',
        '[ERROR] payments-api: Cache connection reset by server',
      ],
    },
  },
  {
    id: 'scenario-memory-leak',
    name: 'Order Service Running Out of Memory After Update',
    category: 'system_failures',
    badge: 'Memory Issue',
    description: 'Order service servers keep crashing and restarting right after software update v2.7.4.',
    learningPoint: 'Links rising memory usage to a recent update and recalls the matching earlier rollback.',
    hasPriorMemory: true,
    priorMemoryId: 'INC-1205',
    initialIncident: {
      title: 'Order service restarting due to full memory',
      service: 'order-service',
      severity: 'P1',
      description: 'Memory usage climbed to 96% of the server limit after update v2.7.4, causing automatic restarts.',
      environment: 'production',
      metrics: {
        errorRate: 14.2,
        latencyMs: 2400,
        cpuPercent: 65,
        memoryPercent: 96,
        dbConnectionsPercent: 35,
        timestamp: new Date().toISOString(),
      },
      deployment: {
        version: 'v2.7.4',
        deployedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        commitHash: '8b3c9f2',
        author: 'dev@opsmemory.io',
        description: 'Added real-time order update buffer',
        changedFiles: ['src/buffers/orderStream.ts', 'src/listeners/webhook.ts'],
      },
      logs: [
        '[WARN] order-service: Memory used 1984MB / 2048MB (96.8%)',
        '[CRITICAL] kubelet: Container order-service exceeded memory limit and was restarted (OOMKilled)',
      ],
    },
  },
  {
    id: 'scenario-auth-cpu',
    name: 'Login Service High CPU During Traffic Burst',
    category: 'system_failures',
    badge: 'CPU Spike',
    description: 'A surge of user logins drives CPU usage to 94% because security keys are not cached.',
    learningPoint: 'Matches Past Incident INC-1150 and highlights enabling key caching.',
    hasPriorMemory: true,
    priorMemoryId: 'INC-1150',
    initialIncident: {
      title: 'Login service slow with 94% CPU usage',
      service: 'auth-service',
      severity: 'P2',
      description: 'Login verification slowed to 3.9 seconds with CPU at 94% during a login burst.',
      environment: 'production',
      metrics: {
        errorRate: 6.8,
        latencyMs: 3900,
        cpuPercent: 94,
        memoryPercent: 62,
        dbConnectionsPercent: 38,
        timestamp: new Date().toISOString(),
      },
      logs: [
        '[WARN] auth-service: Slow response (>450ms) verifying security tokens',
        '[INFO] auth-service: Security keys fetched from network on every login',
      ],
    },
  },
];

export class SimulationService {
  public getScenarios(): SimulationScenario[] {
    return SCENARIOS;
  }

  public launchScenario(scenarioId: string): Incident {
    const scenario = SCENARIOS.find(s => s.id === scenarioId);
    if (!scenario) throw new Error(`Scenario ${scenarioId} not found`);

    const incidentId = `INC-${Math.floor(1300 + Math.random() * 600)}`;
    const now = new Date().toISOString();

    const incident: Incident = {
      id: incidentId,
      title: scenario.initialIncident.title || 'Sample System Problem',
      service: scenario.initialIncident.service || 'payments-api',
      severity: scenario.initialIncident.severity || 'P1',
      status: 'triggered',
      description: scenario.initialIncident.description || '',
      environment: scenario.initialIncident.environment || 'production',
      createdAt: now,
      updatedAt: now,
      metrics: scenario.initialIncident.metrics || {
        errorRate: 15,
        latencyMs: 3500,
        cpuPercent: 75,
        memoryPercent: 70,
        dbConnectionsPercent: 85,
        timestamp: now,
      },
      deployment: scenario.initialIncident.deployment,
      logs: scenario.initialIncident.logs || [],
      timeline: [
        {
          id: uuidv4(),
          timestamp: now,
          source: 'system',
          title: `Sample Problem Started: ${scenario.name}`,
          description: `Alert triggered for "${scenario.initialIncident.service}". Health data and logs collected.`,
          status: 'completed',
        },
      ],
      memoryMatches: [],
      diagnosisCandidates: [],
      recommendedActions: [],
      isSimulated: true,
      simulationScenarioId: scenario.id,
    };

    incidentStore.save(incident);
    console.log(`[Simulator] Started "${scenario.name}" -> ${incidentId}`);
    return incident;
  }
}

export const simulationService = new SimulationService();
