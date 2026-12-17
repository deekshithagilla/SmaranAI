import { AddressInfo } from 'net';
import { createApp } from '../src/app.js';
import { agentOrchestrator } from '../src/services/agent.js';
import { incidentStore } from '../src/db/store.js';
import { memoryBankService } from '../src/services/memoryBank.js';
import { postMortemService } from '../src/services/postmortem.js';
import { authStore } from '../src/db/authStore.js';

async function runTests() {
  console.log('🧪 Starting SmaranAI Backend & API Integration Test Suite...');

  // 1. Natural Language Parsing Test
  console.log('\n--- 1. Testing Natural Language Parser ---');
  const parsed = await agentOrchestrator.parseFreeFormIncident(
    "Payments API latency increased to 5 seconds after today's deployment. Database connections are at 98%."
  );
  console.log('Parsed Result:', {
    service: parsed.service,
    severity: parsed.severity,
    latencyMs: parsed.metrics?.latencyMs,
    dbConnectionsPercent: parsed.metrics?.dbConnectionsPercent,
  });
  if (parsed.service !== 'payments-api') throw new Error('Service extraction failed');
  if (parsed.metrics?.dbConnectionsPercent !== 98) throw new Error('DB connection extraction failed');
  console.log('✅ Natural Language Parser passed');

  // 2. Incident Creation & Autonomous Investigation + Memory Trace
  console.log('\n--- 2. Testing Autonomous Investigation Pipeline & Memory Trace ---');
  const incident = incidentStore.save({
    id: 'INC-TEST-1',
    title: 'Test Surge on Payments API',
    service: 'payments-api',
    severity: 'P1',
    status: 'triggered',
    description: 'Sudden 504 timeouts and DB saturation',
    environment: 'production',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metrics: {
      errorRate: 19.5,
      latencyMs: 4900,
      cpuPercent: 78,
      memoryPercent: 65,
      dbConnectionsPercent: 97,
      timestamp: new Date().toISOString(),
    },
    logs: [
      '[ERROR] payments-api: TimeoutException: Timed out waiting for connection from pool "pg-pool-main"',
    ],
    timeline: [],
    memoryMatches: [],
    diagnosisCandidates: [],
    recommendedActions: [],
  });

  const investigated = await agentOrchestrator.investigate(incident.id, (step) => {
    console.log(`[Stream Event] ${step.source.toUpperCase()}: ${step.title}`);
  });

  if (investigated.memoryMatches.length === 0) throw new Error('Expected Hindsight memory recall matches');
  if (!investigated.memoryTrace || investigated.memoryTrace.steps.length < 3) {
    throw new Error('Expected structured memoryTrace steps on investigated incident');
  }
  console.log('Top Diagnosis:', investigated.diagnosisCandidates[0]?.rootCause);
  console.log('Memory Trace Steps:', investigated.memoryTrace.steps.map(s => s.operation).join(' -> '));
  console.log('✅ Autonomous Investigation & Memory Trace passed');

  // 3. Human Approval Gate
  console.log('\n--- 3. Testing Human Approval Gate ---');
  const remediateAction = investigated.recommendedActions.find(a => a.category === 'remediation');
  if (!remediateAction) throw new Error('Expected remediation action');

  const executed = await agentOrchestrator.executeAction(investigated.id, remediateAction.id);
  const updatedAction = executed.recommendedActions.find(a => a.id === remediateAction.id);
  if (updatedAction?.approvalStatus !== 'executed') throw new Error('Action execution status mismatch');
  console.log('✅ Human Action Approval & Execution passed');

  // 4. Human Feedback & Hindsight Retention
  console.log('\n--- 4. Testing Feedback & Hindsight Retention ---');
  const resolveRes = await agentOrchestrator.resolveIncident({
    incidentId: investigated.id,
    feedback: {
      diagnosisAccuracy: 'correct',
      fixOutcome: 'success',
      comments: 'Scaling connection pool immediately cleared 504 timeouts. Verified by SRE on-call.',
      submittedAt: new Date().toISOString(),
      engineerName: 'Lead SRE',
      retainedToHindsight: true,
    },
  });
  if (resolveRes.incident.status !== 'resolved') throw new Error('Incident not marked resolved');
  if (resolveRes.incident.memoryTrace?.retainStatus !== 'experience_retained') {
    throw new Error('Expected memoryTrace.retainStatus to be experience_retained');
  }
  console.log('✅ Feedback & Hindsight Retention passed');

  // 5. Post-Mortem Generation & Retention
  console.log('\n--- 5. Testing Automated Post-Mortem & Hindsight Retention ---');
  const draftPostMortem = postMortemService.generateDraft(resolveRes.incident);
  const postMortemRetain = await postMortemService.retainPostMortem(draftPostMortem);
  if (!postMortemRetain.success) throw new Error('Post-Mortem retention failed');
  console.log('✅ Post-Mortem Generation & Retention passed');

  // 6. Memory Explorer Search
  console.log('\n--- 6. Testing Hindsight Memory Search ---');
  const searchResults = await memoryBankService.searchMemories('payments-api database connection pool');
  if (searchResults.length === 0) throw new Error('Memory search returned 0 items');
  console.log(`Found ${searchResults.length} memories in Hindsight memory explorer.`);
  console.log('✅ Hindsight Memory Search passed');

  // 7. HTTP Endpoint Tests (Webhook, Stateless vs Hindsight Comparison, Reflect Brief)
  console.log('\n--- 7. Testing HTTP Endpoints (/webhook, /compare-stateless, /reflect-brief) ---');
  const app = createApp();
  const server = app.listen(0);

  try {
    const port = (server.address() as AddressInfo).port;
    const baseUrl = `http://127.0.0.1:${port}/api`;

    // 7a. GET /api/memory/reflect-brief
    const briefRes = await fetch(`${baseUrl}/memory/reflect-brief`);
    if (briefRes.status !== 200) throw new Error(`/memory/reflect-brief returned ${briefRes.status}`);
    const briefJson: any = await briefRes.json();
    if (!briefJson.brief?.topRecurringPattern || !briefJson.brief?.antiPatternWarning || !briefJson.brief?.recommendedPreventiveAction) {
      throw new Error('Incomplete reflect-brief payload');
    }
    console.log('Reflect Brief Pattern:', briefJson.brief.topRecurringPattern);
    console.log('✅ GET /api/memory/reflect-brief passed');

    // 7b. POST /api/incidents/webhook (trigger Datadog Redis + DB trap payload)
    const webhookRes = await fetch(`${baseUrl}/incidents/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        alertSource: 'Datadog',
        service: 'payments-api',
        severity: 'P1',
        errorSignature: 'RedisClientTimeout: lock contention on redis-cluster-node-02 (DB pool 89%)',
        metricsSnapshot: {
          errorRate: 18.2,
          latencyMs: 4400,
          cpuPercent: 85,
          memoryPercent: 70,
          dbConnectionsPercent: 89,
        },
        recentCommitHash: '4d2a8b0',
        rawStackTrace: '[WARN] payments-api: RedisClientTimeout timed out after 5000ms',
      }),
    });
    if (webhookRes.status !== 201) throw new Error(`/incidents/webhook returned ${webhookRes.status}`);
    const webhookJson: any = await webhookRes.json();
    if (!webhookJson.incidentId || !webhookJson.investigated || !webhookJson.incident?.diagnosisCandidates?.length) {
      throw new Error('Webhook failed to auto-investigate incident');
    }
    console.log('Webhook Created & Investigated:', webhookJson.incidentId, '| Top Cause:', webhookJson.incident.diagnosisCandidates[0].rootCause);
    console.log('✅ POST /api/incidents/webhook passed');

    // 7c. POST /api/incidents/:id/compare-stateless
    const compareRes = await fetch(`${baseUrl}/incidents/${webhookJson.incidentId}/compare-stateless`, {
      method: 'POST',
    });
    if (compareRes.status !== 200) throw new Error(`/compare-stateless returned ${compareRes.status}`);
    const compareJson: any = await compareRes.json();
    const comp = compareJson.comparison;
    if (!comp?.statelessDiagnosis || !comp?.hindsightDiagnosis || !comp?.statelessRiskWarning) {
      throw new Error('Incomplete compare-stateless payload');
    }
    if (!comp.statelessRiskWarning.includes('INC-1098')) {
      throw new Error('Expected statelessRiskWarning to highlight INC-1098 failed fix trap');
    }
    if (comp.timeSavedMinutes <= 0) {
      throw new Error('Expected positive timeSavedMinutes with Hindsight memory');
    }
    console.log('Comparison Risk Warning:', comp.statelessRiskWarning.slice(0, 95) + '...');
    console.log('Time Saved Minutes:', comp.timeSavedMinutes);
    console.log('✅ POST /api/incidents/:id/compare-stateless passed');

    // 8. Authentication Verification (/signup, /login, /me)
    console.log('\n--- 8. Testing Real Authentication Validation ---');
    const testEmail = `auth-test-${Date.now()}@smaranai.io`;
    const badLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nobody@smaranai.io', password: 'wrong' }),
    });
    if (badLogin.status !== 401) throw new Error(`Expected 401 on unknown email, got ${badLogin.status}`);

    const weakSignup = await fetch(`${baseUrl}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: testEmail, password: '123' }),
    });
    if (weakSignup.status !== 400) throw new Error(`Expected 400 on short password, got ${weakSignup.status}`);

    const goodSignup = await fetch(`${baseUrl}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: testEmail, password: 'Password123!' }),
    });
    if (goodSignup.status !== 201) throw new Error(`Expected 201 on valid signup, got ${goodSignup.status}`);
    const signupJson: any = await goodSignup.json();
    if (!signupJson.token || signupJson.user?.email !== testEmail) {
      throw new Error('Signup did not return user and token');
    }

    const dupSignup = await fetch(`${baseUrl}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: testEmail, password: 'Password123!' }),
    });
    if (dupSignup.status !== 409) throw new Error(`Expected 409 on duplicate signup, got ${dupSignup.status}`);

    const wrongPassLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'WrongPassword!' }),
    });
    if (wrongPassLogin.status !== 401) throw new Error(`Expected 401 on wrong password, got ${wrongPassLogin.status}`);

    const validLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'Password123!' }),
    });
    if (validLogin.status !== 200) throw new Error(`Expected 200 on valid login, got ${validLogin.status}`);
    const loginJson: any = await validLogin.json();

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${loginJson.token}` },
    });
    if (meRes.status !== 200) throw new Error(`Expected 200 on /auth/me, got ${meRes.status}`);

    authStore.removeByEmail(testEmail);
    console.log('✅ Authentication verification & password rejection passed');
  } finally {
    server.close();
    incidentStore.resetToDefault();
  }

  console.log('\n🎉 ALL 10 BACKEND & HTTP INTEGRATION TESTS PASSED SUCCESSFULLY!\n');
}

runTests().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
