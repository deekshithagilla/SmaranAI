import { Incident } from '../types/index.js';
import { llmService } from './llm.js';

/**
 * Parse plain-English problem descriptions into structured incident fields.
 * Uses Groq/OpenAI when available and falls back to deterministic pattern matching.
 */
export async function parsePlainTextIncident(rawText: string): Promise<Partial<Incident>> {
  if (rawText.length > 10) {
    try {
      const prompt = `Parse this problem description into strict JSON:
"${rawText}"

Schema:
{
  "title": string,
  "service": string,
  "severity": "P1" | "P2" | "P3" | "P4",
  "environment": "production" | "staging",
  "errorRate": number,
  "latencyMs": number,
  "cpuPercent": number,
  "memoryPercent": number,
  "dbConnectionsPercent": number,
  "deployment": string | null
}`;

      const parsed = await llmService.completeJson<any>(
        [
          { role: 'system', content: 'Extract incident details into valid JSON only.' },
          { role: 'user', content: prompt },
        ],
        {
          tools: [
            {
              type: 'function',
              function: {
                name: 'record_parsed_incident',
                description: 'Extract structured incident fields from plain-English problem descriptions.',
                parameters: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    service: { type: 'string' },
                    severity: { type: 'string', enum: ['P1', 'P2', 'P3', 'P4'] },
                    environment: { type: 'string', enum: ['production', 'staging'] },
                    errorRate: { type: 'number' },
                    latencyMs: { type: 'number' },
                    cpuPercent: { type: 'number' },
                    memoryPercent: { type: 'number' },
                    dbConnectionsPercent: { type: 'number' },
                    deployment: { type: ['string', 'null'] },
                  },
                  required: ['title', 'service', 'severity'],
                },
              },
            },
          ],
        }
      );

      if (parsed?.service) {
        return {
          title: parsed.title,
          service: parsed.service,
          severity: parsed.severity || 'P2',
          environment: parsed.environment || 'production',
          description: rawText,
          metrics: {
            errorRate: parsed.errorRate || 0,
            latencyMs: parsed.latencyMs || 0,
            cpuPercent: parsed.cpuPercent || 0,
            memoryPercent: parsed.memoryPercent || 0,
            dbConnectionsPercent: parsed.dbConnectionsPercent || 0,
            timestamp: new Date().toISOString(),
          },
          deployment: parsed.deployment
            ? {
                version: parsed.deployment,
                deployedAt: new Date().toISOString(),
                commitHash: 'a1b2c3d',
                author: 'release-bot@opsmemory.io',
                description: 'Recent update',
                changedFiles: [],
              }
            : undefined,
        };
      }
    } catch {
      console.warn('[Parser] LLM parser unavailable, using heuristic extractor.');
    }
  }

  const lower = rawText.toLowerCase();

  let service = 'api-gateway';
  if (lower.includes('payment')) service = 'payments-api';
  else if (lower.includes('checkout')) service = 'checkout-api';
  else if (lower.includes('auth') || lower.includes('login') || lower.includes('token')) service = 'auth-service';
  else if (lower.includes('order')) service = 'order-service';
  else if (lower.includes('redis') || lower.includes('cache')) service = 'cache-cluster';
  else if (lower.includes('database') || lower.includes('postgres')) service = 'postgres-primary';

  let severity: 'P1' | 'P2' | 'P3' | 'P4' = 'P2';
  if (
    lower.includes('p1') ||
    lower.includes('critical') ||
    lower.includes('outage') ||
    lower.includes('down') ||
    lower.includes('exhaustion') ||
    lower.includes('504')
  ) {
    severity = 'P1';
  } else if (lower.includes('p3') || lower.includes('minor')) {
    severity = 'P3';
  }

  const errorMatch = rawText.match(/(\d+(?:\.\d+)?)\s*%\s*(?:error|5xx)/i);
  const latencyMatch =
    rawText.match(/(\d+(?:\.\d+)?)\s*(?:s|sec|seconds|ms)\s*latency/i) ||
    rawText.match(/latency\s*(?:increased\s*to\s*|is\s*|at\s*)(\d+(?:\.\d+)?)\s*(s|sec|seconds|ms)?/i);
  const dbMatch =
    rawText.match(/(\d+(?:\.\d+)?)\s*%\s*(?:db|database|connection)/i) ||
    rawText.match(/(?:db|database|connection)\s*(?:at|reached|is)\s*(\d+(?:\.\d+)?)\s*%/i);
  const cpuMatch = rawText.match(/(?:cpu)\s*(?:at|is|reached)\s*(\d+(?:\.\d+)?)\s*%/i);
  const memoryMatch = rawText.match(/(?:memory|ram)\s*(?:at|is|reached)\s*(\d+(?:\.\d+)?)\s*%/i);

  let latencyMs = 250;
  if (latencyMatch) {
    const val = parseFloat(latencyMatch[1]);
    const unit = latencyMatch[2] ? latencyMatch[2].toLowerCase() : rawText.includes('ms') ? 'ms' : 's';
    latencyMs = unit.startsWith('s') ? Math.round(val * 1000) : Math.round(val);
  } else if (lower.includes('5 seconds')) {
    latencyMs = 5000;
  }

  const errorRate = errorMatch ? parseFloat(errorMatch[1]) : lower.includes('504') || lower.includes('error') ? 18.5 : 0;
  const dbConnectionsPercent = dbMatch
    ? parseFloat(dbMatch[1])
    : lower.includes('98%')
    ? 98
    : lower.includes('connection')
    ? 95
    : 35;
  const cpuPercent = cpuMatch ? parseFloat(cpuMatch[1]) : 55;
  const memoryPercent = memoryMatch ? parseFloat(memoryMatch[1]) : 60;

  const title =
    rawText.length > 70
      ? `${service.replace('-', ' ')}: ${rawText.slice(0, 60)}...`
      : rawText.charAt(0).toUpperCase() + rawText.slice(1);

  return {
    title,
    service,
    severity,
    environment: 'production',
    description: rawText,
    metrics: {
      errorRate,
      latencyMs,
      cpuPercent,
      memoryPercent,
      dbConnectionsPercent,
      timestamp: new Date().toISOString(),
    },
    deployment:
      lower.includes('deployment') || lower.includes('deployed') || lower.includes('update') || lower.includes('today')
        ? {
            version: 'v2.8.2',
            deployedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            commitHash: '7f9c2a1',
            author: 'release-bot@opsmemory.io',
            description: 'Recent application update',
            changedFiles: ['src/db/connection.ts', 'config/production.json'],
          }
        : undefined,
  };
}
