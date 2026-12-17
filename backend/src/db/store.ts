import fs from 'fs';
import path from 'path';
import { Incident, DashboardStats } from '../types/index.js';
import { INITIAL_INCIDENTS, SEED_HISTORICAL_MEMORIES } from './seedData.js';
import { hindsightService } from '../services/hindsight.js';
import { config } from '../config.js';
import { calculateResolutionBenchmark } from '../services/metrics.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const INCIDENTS_FILE = path.resolve(DATA_DIR, 'incidents.json');

export class IncidentStore {
  private incidents: Map<string, Incident> = new Map();

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } catch (err) {
        console.error('Failed to create data dir', err);
      }
    }

    hindsightService.seedMemories(config.hindsightBankId, SEED_HISTORICAL_MEMORIES);

    if (fs.existsSync(INCIDENTS_FILE)) {
      try {
        const raw = fs.readFileSync(INCIDENTS_FILE, 'utf-8');
        const list: Incident[] = JSON.parse(raw);
        for (const inc of list) {
          this.incidents.set(inc.id, inc);
        }
        console.log(`[Store] Loaded ${this.incidents.size} incidents from disk.`);
        return;
      } catch {
        console.warn('[Store] Failed to read saved incidents, using defaults.');
      }
    }

    for (const inc of INITIAL_INCIDENTS) {
      this.incidents.set(inc.id, inc);
    }
    this.persist();
    console.log(`[Store] Initialized with ${this.incidents.size} default incidents.`);
  }

  private persist() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const list = Array.from(this.incidents.values());
      fs.writeFileSync(INCIDENTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Store] Failed to write incidents to disk', err);
    }
  }

  public getAll(): Incident[] {
    return Array.from(this.incidents.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getById(id: string): Incident | undefined {
    return this.incidents.get(id);
  }

  public save(incident: Incident): Incident {
    incident.updatedAt = new Date().toISOString();
    this.incidents.set(incident.id, incident);
    this.persist();
    return incident;
  }

  public delete(id: string): boolean {
    const deleted = this.incidents.delete(id);
    if (deleted) this.persist();
    return deleted;
  }

  public resetToDefault(): void {
    this.incidents.clear();
    for (const inc of INITIAL_INCIDENTS) {
      this.incidents.set(inc.id, inc);
    }
    hindsightService.seedMemories(config.hindsightBankId, SEED_HISTORICAL_MEMORIES);
    this.persist();
    console.log('[Store] Reset incidents and memory store to initial state.');
  }

  public getDashboardStats(): DashboardStats {
    const all = this.getAll();
    const active = all.filter(i => i.status !== 'resolved').length;
    const resolved = all.filter(i => i.status === 'resolved');

    const memories = hindsightService.listAllMemories(config.hindsightBankId);
    const successfulMemories = memories.filter(m => m.outcome === 'success');
    const failedMemories = memories.filter(m => m.outcome === 'failed');

    // Compute real average fix time from resolved incidents + recorded successful fixes
    const fixTimes: number[] = [
      ...resolved.map(i => i.recoveryTimeMinutes).filter((v): v is number => typeof v === 'number'),
      ...successfulMemories.map(m => m.recoveryTimeMinutes).filter((v): v is number => typeof v === 'number'),
    ];
    const avgMinutes = fixTimes.length > 0
      ? fixTimes.reduce((sum, m) => sum + m, 0) / fixTimes.length
      : 5.8;

    const minutes = Math.floor(avgMinutes);
    const seconds = Math.round((avgMinutes - minutes) * 60);
    const benchmark = calculateResolutionBenchmark(all, memories);

    return {
      activeIncidents: active,
      resolvedToday: resolved.length + successfulMemories.length,
      avgResolutionTimeFormatted: `${minutes}m ${seconds}s`,
      avgResolutionTimeMinutes: Number(avgMinutes.toFixed(1)),
      historicalMemoriesCount: memories.length,
      successfulResolutionsCount: successfulMemories.length,
      failedResolutionsCount: failedMemories.length,
      learningAccelerationPercent: benchmark.learningGainPercent,
    };
  }
}

export const incidentStore = new IncidentStore();
