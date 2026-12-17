import { 
  Incident, 
  DashboardStats, 
  EngineerFeedback, 
  PostMortem, 
  StoredMemoryRecord, 
  SimulationScenario,
  SreIntelligenceBrief,
  StatelessComparisonResult,
  WebhookAlertPayload,
} from '../types';

const envApiUrl = typeof import.meta !== 'undefined' && (import.meta as any).env ? (import.meta as any).env.VITE_API_URL : undefined;
const BASE_URL = envApiUrl ? `${envApiUrl.replace(/\/$/, '')}/api` : '/api';

export const api = {
  // Incidents
  async getIncidents(): Promise<Incident[]> {
    const res = await fetch(`${BASE_URL}/incidents`);
    const data = await res.json();
    return data.incidents || [];
  },

  async getStats(): Promise<DashboardStats> {
    const res = await fetch(`${BASE_URL}/incidents/stats`);
    const data = await res.json();
    return data.stats;
  },

  async getIncident(id: string): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/incidents/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch incident');
    return data.incident;
  },

  async createIncident(incidentData: Partial<Incident>): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(incidentData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create incident');
    return data.incident;
  },

  async ingestWebhook(payload: WebhookAlertPayload): Promise<{ incidentId: string; incident: Incident; alertSource: string }> {
    const res = await fetch(`${BASE_URL}/incidents/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to ingest monitoring webhook');
    return data;
  },

  async parseNaturalLanguage(text: string): Promise<Partial<Incident>> {
    const res = await fetch(`${BASE_URL}/incidents/parse-nl`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to parse text');
    return data.parsed;
  },

  async investigateIncident(id: string): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/incidents/${id}/investigate`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to investigate incident');
    return data.incident;
  },

  async compareStateless(incidentId: string): Promise<StatelessComparisonResult> {
    const res = await fetch(`${BASE_URL}/incidents/${incidentId}/compare-stateless`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to compare stateless vs Hindsight');
    return data.comparison;
  },

  async approveAction(incidentId: string, actionId: string): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/incidents/${incidentId}/actions/${actionId}/approve`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to approve action');
    return data.incident;
  },

  async rejectAction(incidentId: string, actionId: string, reason: string): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/incidents/${incidentId}/actions/${actionId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to reject action');
    return data.incident;
  },

  async resolveIncident(incidentId: string, feedback: EngineerFeedback): Promise<{ incident: Incident; memoryId: string }> {
    const res = await fetch(`${BASE_URL}/incidents/${incidentId}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedback }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to resolve incident');
    return data;
  },

  async generatePostMortemDraft(incidentId: string): Promise<PostMortem> {
    const res = await fetch(`${BASE_URL}/incidents/${incidentId}/postmortem/draft`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to generate post-mortem');
    return data.postMortem;
  },

  async retainPostMortem(postMortem: PostMortem): Promise<{ success: boolean; memoryId: string }> {
    const res = await fetch(`${BASE_URL}/incidents/${postMortem.incidentId}/postmortem/retain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postMortem }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to retain post-mortem');
    return data;
  },

  async resetData(): Promise<void> {
    await fetch(`${BASE_URL}/incidents/reset`, { method: 'POST' });
  },

  // Memory
  async getMemories(): Promise<{ memories: StoredMemoryRecord[]; status: any }> {
    const res = await fetch(`${BASE_URL}/memory`);
    const data = await res.json();
    return data;
  },

  async getReflectBrief(): Promise<SreIntelligenceBrief> {
    const res = await fetch(`${BASE_URL}/memory/reflect-brief`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load Hindsight reflection brief');
    return data.brief;
  },

  async recallMemories(query: string, filters?: { service?: string; outcome?: string }): Promise<StoredMemoryRecord[]> {
    const res = await fetch(`${BASE_URL}/memory/recall`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, ...filters }),
    });
    const data = await res.json();
    return data.results || [];
  },

  // Simulations
  async getScenarios(): Promise<SimulationScenario[]> {
    const res = await fetch(`${BASE_URL}/simulations`);
    const data = await res.json();
    return data.scenarios || [];
  },

  async launchScenario(scenarioId: string): Promise<Incident> {
    const res = await fetch(`${BASE_URL}/simulations/launch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenarioId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to launch scenario');
    return data.incident;
  },

  // Health
  async getHealth(): Promise<any> {
    const res = await fetch(`${BASE_URL}/health`);
    return await res.json();
  },

  // Authentication
  async signup(payload: {
    name: string;
    email: string;
    password: string;
    role?: string;
    team?: string;
  }): Promise<{ user: { id: string; name: string; email: string; role: string; team: string }; token: string }> {
    const res = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create account');
    return data;
  },

  async login(payload: {
    email: string;
    password: string;
  }): Promise<{ user: { id: string; name: string; email: string; role: string; team: string }; token: string }> {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid email or password');
    return data;
  },

  async getCurrentUser(
    token: string
  ): Promise<{ id: string; name: string; email: string; role: string; team: string }> {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Session invalid');
    return data.user;
  },

  async updateProfile(
    token: string,
    payload: { name: string; role: string; team: string }
  ): Promise<{ id: string; name: string; email: string; role: string; team: string }> {
    const res = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update profile');
    return data.user;
  },
};
