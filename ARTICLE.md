# Why Our Incident Agent Remembers Failed Fixes With Hindsight

At 2:14 AM, our `payments-api` p95 latency hit 4.2 seconds, database connections climbed to 88%, and Redis clients began timing out. Three weeks earlier, a tired on-call engineer had seen similar database saturation, doubled `DB_MAX_CONNECTIONS`, spiked database CPU to 100%, and triggered a 28-minute outage—yet our stateless AI assistant immediately recommended doubling the pool again.

That mistake pushed us to stop treating incident triage as a fresh prompt every time an alert fires. We built **SmaranAI**, an incident-response platform wired into [Hindsight](https://hindsight.vectorize.io/), so every outage investigation checks what worked, what failed, and why before suggesting a single remediation step.

![SmaranAI Overview Dashboard connected to Hindsight Cloud showing operational metrics and the Weekly Intelligence Summary](https://raw.githubusercontent.com/deekshithagilla/SmaranAI/master/docs/screenshots/02-overview-dashboard.png)
*SmaranAI's live overview (`Hindsight Cloud Connected`): tracking active incidents, resolved outages (`Average Fix Time: 7m 15s`, `51% faster using history`), saved outcomes (`3 worked · 1 avoided`), and a weekly intelligence summary synthesized from past incidents.*

## What SmaranAI Does and How It Fits Together

SmaranAI is a TypeScript monorepo split into a React + Vite frontend (`frontend/`) and an Express orchestrator (`backend/`). Incoming alerts arrive either through an engineer's plain-English report, a structured incident form, or automated monitoring webhooks from PagerDuty, Datadog, or GitHub Actions (`POST /api/incidents/webhook`).

Instead of jumping straight to a generic LLM completion, the backend pulls metrics, logs, and recent deployment commits, then queries a persistent memory bank (`smaranai-production`) powered by the [Hindsight open-source engine](https://github.com/vectorize-io/hindsight) (`@vectorize-io/hindsight-client`).

```mermaid
flowchart LR
  A["Datadog / PagerDuty Webhook or UI Alert"] --> B["Express Backend & Groq Orchestrator"]
  B -->|"recall() - Symptom & Tag Search"| C[("Hindsight Bank: smaranai-production")]
  C -->|"EXPERIENCE, FACT, OBSERVATION, OPINION"| D["Memory Trace + Failed-Fix Guardrail"]
  D --> E["Ranked Root Causes"]
  E --> F["Stateless vs. Hindsight Comparison"]
  E --> G["Human Approval Gate"]
  G --> H["Resolve & Capture Engineer Feedback"]
  H -->|"retain() - Outcome + Context"| C
  I["Post-Resolution Summary Report"] -->|"retain() - Fact / Runbook"| C
  C -->|"reflect() - Cross-Incident Synthesis"| J["Weekly Intelligence Summary"]
```

Groq inference (`openai/gpt-oss-120b` with automatic fallback to `qwen/qwen3-32b`) structures candidate diagnoses, while a deterministic diagnostic layer ensures triage keeps running even if an upstream model endpoint returns malformed JSON or rate-limits under pressure.

## The Core Problem: Storing Failed Fixes, Not Just Successes

Most operational runbooks and vector search setups share a subtle flaw: they bias heavily toward fixes that worked, while burying bad experiments in Slack threads. Understanding [why persistent agent memory matters](https://vectorize.io/what-is-agent-memory) changed how we modeled every incident record.

In our `payments-api` history, two outages looked nearly identical on a surface glance at latency and database saturation:

- **`INC-1042` (Success):** Latency jumped to `5200ms`, `504` errors spiked, and database connections sat at `98%` with normal cache behavior. Increasing the connection pool from `100` to `150` restored health in **4 minutes**.
- **`INC-1098` (Failure):** Latency hit `4200ms` and database connections hit `88%`—but Redis client timeouts were firing underneath. Increasing the database connection pool **failed**, drove database CPU to `100%`, and caused a **28-minute** outage before Redis connection limits were restored.

If an agent only retrieves successful episodes—or treats all retained text equally—it keeps suggesting `INC-1042`'s pool bump every time database usage crosses 80%. We had to make failure an explicit, first-class signal in memory retrieval.

![Five-step closed-loop learning progression in SmaranAI](https://raw.githubusercontent.com/deekshithagilla/SmaranAI/master/docs/screenshots/05-how-it-learns.png)
*How each resolved incident updates future investigations: recording outcomes and mistakes avoids repeating harmful changes on recurring failure patterns.*

## How We Integrated `retain`, `recall`, and `reflect`

We isolated all memory operations inside `backend/src/services/hindsight.ts` and `backend/src/services/memoryBank.ts` so every write, retrieval, and synthesis call stays server-side with typed metadata.

### 1. Structured `retain()` When Engineers Close an Incident

Whenever an engineer submits feedback or saves a post-resolution report, SmaranAI pushes both the raw summary and structured metadata (`memoryType`, `incidentId`, `outcome`, tags) into Hindsight. Here is the exact call from `backend/src/services/hindsight.ts`:

```ts
await this.client.retain(bankId, content, {
  timestamp: new Date(timestamp),
  context: options?.context,
  tags,
  metadata: {
    ...metadata,
    memoryType,
    incidentId: options?.incidentId || '',
    outcome: options?.outcome || '',
  },
});
```

Separating `experience` (incident episodes), `fact` (verified post-resolution runbooks), `observation` (symptom patterns), and `opinion` (human engineering notes) turned out to matter more than we initially expected. Engineer notes such as *"Pool increase made DB CPU worse; fix Redis timeout instead"* carry far higher signal during triage than raw log lines.

### 2. Guarded `recall()` With Explicit Failed-Fix Warnings

When a new incident opens, `memoryBankService.recallSimilarIncidents()` runs symptom-weighted retrieval against `smaranai-production`, then checks `m.outcome === 'failed'` before generating investigation advice (`backend/src/services/memoryBank.ts`):

```ts
if (isNegative) {
  whyMatters = `CRITICAL WARNING: Previous attempt to apply "${m.resolution}" for matching symptoms failed (${m.engineerFeedback || 'Did not fix issue'}). Do not repeat this action!`;
} else if (m.service === service) {
  whyMatters = `Current incident shares matching symptoms and operational signature with historical ${m.incidentId || 'incident'}.`;
} else {
  whyMatters = `Cross-service pattern match: identical symptom progression observed in ${m.service}.`;
}
```

Engineers can also query stored records directly from the **Past Incident Knowledge** view in plain English (`"Find problems where increasing the DB pool failed"`) and filter by service or whether a fix worked or failed.

![Searchable Past Incident Knowledge explorer backed by Hindsight](https://raw.githubusercontent.com/deekshithagilla/SmaranAI/master/docs/screenshots/04-past-knowledge.png)
*Past Incident Knowledge explorer showing natural-language search, outcome filters (`Fix Worked` / `Fix Failed`), and historical recovery times.*

### 3. Cross-Incident `reflect()` for Weekly Pattern Synthesis

Single-incident `recall()` helps during an outage, while `reflect()` steps back across the whole bank to surface recurring trends on our overview page (`backend/src/services/hindsight.ts`):

```ts
const reflectRes: any = await this.client.reflect(bankId, query, {
  context: options?.context,
  tags: options?.tags,
  includeFacts: true,
});

const answer = reflectRes?.answer || reflectRes?.text || reflectRes?.response;
if (answer && typeof answer === 'string') {
  return {
    answer,
    basedOnMemories: bankList.slice(0, 5),
    isLive: true,
  };
}
```

That call feeds the **Weekly Intelligence Summary** (`GET /api/memory/reflect-brief`), outputting three concise items: the top recurring failure pattern, the active anti-pattern guardrail, and one preventive engineering improvement.

## Concrete Results: Stateless Diagnosis vs. Memory-Backed Triage

To verify whether memory actually changed remediation decisions rather than simply decorating a sidebar, we built `/api/incidents/:id/compare-stateless`. On any active incident, SmaranAI evaluates the exact same symptoms both without memory and with Hindsight records attached.

![Side-by-side comparison of stateless diagnosis vs. Hindsight-backed triage on a critical incident](https://raw.githubusercontent.com/deekshithagilla/SmaranAI/master/docs/screenshots/03-scenario-c-comparison.png)
*Live comparison inside `/incidents/INC-1530` (`payments-api`, `Critical`): stateless triage estimates 28 minutes and walks into `INC-1098`'s mistake, while Hindsight-backed triage isolates Redis connection timeouts causing cache bypass in an estimated 4.8 minutes (`Saves ~23.2 min`).*

On a cold database saturation incident where no matching history exists, SmaranAI investigates conservatively and proposes inspecting pool saturation first. Once that first resolution is saved, subsequent matching database incidents immediately recall `INC-1042` and cut investigation steps down. Most importantly, when Redis timeouts appear alongside elevated database connections, SmaranAI highlights `INC-1098`'s failure and suppresses pool scaling in favor of cache inspection.

We paired that guidance with strict operational guardrails:

- **Human approval before execution:** Every infrastructure or configuration action sits behind an explicit **Approve & Run** / **Skip Action** gate; skipped steps let engineers record *why* so the system learns from rejected suggestions too.
- **Real session security:** Sign-up and login validate credentials against per-user salted `crypto.scryptSync` hashes and HMAC-signed session tokens rather than accepting open client-side sessions.

![SmaranAI enterprise light-mode Sign-In screen](https://raw.githubusercontent.com/deekshithagilla/SmaranAI/master/docs/screenshots/01-login-screen.png)
*Enterprise light-mode Sign-In view protected by salted `crypto.scryptSync` password verification and HMAC-signed cookies.*

## Lessons Learned Building With Persistent Agent Memory

1. **Unstructured logs alone make poor memory.** Retaining raw stack traces polluted recall results with noisy keyword hits. Separating human feedback (`opinion`) and verified outcomes (`fact`) from raw symptoms made retrieval far cleaner.
2. **Failed fixes need stronger ranking weight than successes.** A single bad remediation (`INC-1098`) can waste 30 minutes of database recovery. Flagging `isNegativeExample` explicitly prevented the LLM from defaulting to generic advice.
3. **Never rely solely on synchronous cloud calls during an outage.** We hit intermittent timeouts when external API calls stalled under test load. Maintaining a synchronized local mirror (`localMemoryStore`) inside `HindsightService` ensured investigations never blocked when the remote store was temporarily unreachable, while still calling `client.retain()`, `client.recall()`, and `client.reflect()` whenever connected.
4. **LLM JSON wrappers need deterministic fallbacks.** Even fast tool-capable models occasionally return partial JSON under rate limits. Wrapping Groq calls with schema validation, a single retry, and a deterministic symptom fallback kept incident pipelines reliable under stress.

You can browse the full TypeScript codebase, memory integration services, and test suite in the [SmaranAI GitHub repository](https://github.com/deekshithagilla/SmaranAI).
