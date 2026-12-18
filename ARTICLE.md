# SmaranAI: Teaching Incident-Response Agents to Remember Outages and Avoid Past Mistakes

*How we built a persistent-memory incident intelligence platform powered by Hindsight, Groq, TypeScript, and React.*

---

## The Problem: Engineering Teams Suffer from "Incident Amnesia"

When a production service slows down or starts returning `504 Gateway Timeout` errors at 2:00 AM, most teams follow the exact same exhausting ritual:

1. Read incoming alerts and error logs.
2. Search old Slack threads or ticket systems for clues.
3. Form hypotheses from scratch.
4. Try fixes under pressure—sometimes repeating changes that already failed in a past outage.

Even when AI assistants are added to the workflow, **stateless chatbots start every conversation with zero organizational memory**. They give plausible generic advice, miss environment-specific history, and cannot warn an engineer that a tempting fix caused a worse outage three weeks earlier.

That gap is why we built **SmaranAI** (*from the Sanskrit word "Smarana", meaning remembrance*): an incident-response platform that investigates production problems, remembers every outcome, and becomes measurably more useful with each resolved incident.

![SmaranAI Overview Dashboard showing Hindsight Cloud connectivity, resolution metrics, and the Weekly Intelligence Summary](docs/screenshots/02-overview-dashboard.png)
*SmaranAI Overview Dashboard (`Hindsight Cloud Connected`): live operational metrics (`Current Incidents: 1`, `Successfully Fixed: 4`, `Average Fix Time: 7m 15s` — `51% faster using history`, and `Saved Knowledge: 4` tracking `3 worked · 1 avoided`) alongside the Hindsight `reflect()` Weekly Intelligence Summary.*

---

## The Core Design Loop: Turning Incidents into Compounding Knowledge

Instead of treating AI as a Q&A sidebar, SmaranAI embeds persistent memory directly into the center of the incident lifecycle:

1. **Problem Occurs** — Engineers submit a plain-English description, structured form, or monitoring webhook payload (`PagerDuty`, `Datadog`, `GitHub Actions`).
2. **System Investigates** — The orchestrator extracts symptoms, metrics, logs, and recent deployment metadata.
3. **Past Knowledge Is Checked** — SmaranAI queries the `smaranai-production` Hindsight memory bank via `recall()` to retrieve matching historical incidents, root causes, recovery times, engineer feedback, and negative (failed) examples.
4. **Solution Is Suggested (With Guardrails)** — Ranked likely causes and step-by-step recommended actions are generated, clearly distinguishing verified matches from hypotheses that still need verification. High-impact actions never auto-execute—they pause for **human approval**.
5. **Problem Is Resolved** — Engineers record whether the diagnosis was accurate and whether the fix succeeded, partially helped, or failed.
6. **Knowledge Is Saved** — The outcome, recovery notes, and editable summary report are persisted back into Hindsight via `retain()`, and synthesized across incidents via `reflect()`.

---

## Architecture Overview

```mermaid
flowchart LR
  A["Datadog / PagerDuty Webhook or UI Alert"] --> B["Express Backend & Groq LLM Orchestrator"]
  B -->|"recall() - TEMPR Search"| C[("Hindsight Bank: smaranai-production")]
  C -->|"EXPERIENCE, FACT, OBSERVATION, OPINION"| D["Memory Trace + Negative Memory Guard"]
  D --> E["Calibrated Multi-Candidate Diagnosis"]
  E --> F["Stateless AI vs. Hindsight Comparison"]
  E --> G["Human Approval Gate (Approve / Reject)"]
  G --> H["Resolve & Capture SRE Feedback"]
  H -->|"retain() - Experience + Opinion"| C
  I["Auto-Draft Post-Mortem"] -->|"retain() - Fact / Runbook"| C
  C -->|"reflect() - Cross-Incident Synthesis"| J["Weekly SRE Intelligence Brief"]
```

SmaranAI is built as a full-stack TypeScript monorepo:

- **Frontend (`frontend/`):** React 18, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide icons. Designed with an accessible **light theme** and dedicated URL-routed pages (`/overview`, `/incidents`, `/incidents/:id`, `/knowledge`, `/how-it-learns`, `/simulations`, `/alerts`, `/settings`, `/login`, and `/signup`).
- **Backend (`backend/`):** Node.js and Express orchestrating incident intake, natural-language parsing (`/api/incidents/parse-nl`), autonomous webhook ingestion (`/api/incidents/webhook`), investigation timelines, side-by-side stateless vs. memory comparison (`/api/incidents/:id/compare-stateless`), human approval gates, summary report drafting, and salted `scrypt` authentication (`/api/auth/*`).
- **AI Inference Layer (`backend/src/services/llm.ts`):** Powered by Groq (`openai/gpt-oss-120b` primary with `qwen/qwen3-32b` fallback) and schema-validated JSON parsing, automatically backed by a deterministic multi-symptom diagnostic engine if external inference is unavailable.
- **Persistent Memory Plane (`backend/src/services/hindsight.ts` & `memoryBank.ts`):** Powered by `@vectorize-io/hindsight-client` (`0.10.2`), keeping all API keys strictly server-side while operating against live Hindsight Cloud (`https://api.hindsight.vectorize.io`) or a local Hindsight instance (`http://localhost:8888`), with an active local mirror fallback.

---

## How Hindsight Powers Every Stage (`retain`, `recall`, `reflect`)

### 1. Rich Semantic `retain()` After Resolution & Summary Reports
When an engineer resolves an incident or saves an Incident Summary Report, SmaranAI stores structured context rather than bare log snippets:

- **Typed Records:** Distinguishes `experience` (incident episodes), `fact` (verified post-mortem runbooks), `observation` (symptom patterns), and `opinion` (human engineer takeaways).
- **Rich Context:** Captures the affected service, latency/error/CPU/memory/database-pool metrics, deployment version, root cause, attempted resolution, recovery time, and human notes.

### 2. Pattern-Aware `recall()` During Investigation
When a new incident arrives, SmaranAI queries Hindsight for matching historical symptoms across `smaranai-production`. Retrieved matches surface inside the **Similar Past Problems** panel with relevance scores, resolution outcomes, time-to-fix benchmarks, and an expandable **How history was checked** trace (`RECALL -> FILTER -> RETAIN`).

![How SmaranAI Learns closed-loop 5-step visual workflow](docs/screenshots/05-how-it-learns.png)
*The **How SmaranAI Learns** page illustrates the 5-step compounding loop (`1. A new problem occurs` → `2. The system investigates it` → `3. The problem gets resolved` → `4. The solution is saved` → `5. Future issues resolve faster`) with interactive examples showing how past successes and failed fixes guide future investigations.*

### 3. Remembering Failed Fixes — Not Just Successes
One of the highest-impact patterns in incident response is knowing **what not to do**.

In SmaranAI's seeded learning progression:
- **Incident `INC-1042` (`payments-api`):** Database connection saturation (`98%`) caused `5200ms` latency and `504` timeouts. Increasing the connection pool from `100` to `150` restored service in **4 minutes**.
- **Incident `INC-1098` (`payments-api`):** Similar high latency (`4200ms`) and elevated DB connections (`88%`) appeared—this time accompanied by Redis client timeouts. Increasing the database connection pool **FAILED**, spiked database CPU to `100%`, and caused a **28-minute** outage.

When a future incident exhibits both high DB pressure and Redis timeouts, SmaranAI compares both memories, flags `INC-1098` with an explicit warning, and routes recommendations toward cache remediation instead of repeating the failed pool change.

### 4. Cross-Incident `reflect()` for the Weekly Intelligence Summary
On the **Overview** dashboard (`/overview`), `GET /api/memory/reflect-brief` invokes Hindsight `reflect()` across stored experiences to generate a live **Weekly Intelligence Summary** highlighting:
- **Common Pattern**
- **Mistake to Avoid**
- **Suggested Improvement**

![Past Incident Knowledge searchable Hindsight explorer](docs/screenshots/04-past-knowledge.png)
*The **Past Incident Knowledge** explorer lets engineers search saved Hindsight memories in plain English, filter by service or outcome (`Fix Worked` vs. `Fix Failed`), and inspect historical records such as `INC-1042` (`Database connection pool exhaustion`, resolved in `4m`).*

---

## Proving Memory Value Side by Side

To make the impact of persistent memory concrete during live walkthroughs, SmaranAI includes two built-in verification features:

1. **Without Past Knowledge vs. With SmaranAI (`/compare-stateless`):** Evaluates the active incident side by side—showing what a generic stateless LLM without memory would guess (including falling into the `INC-1098` pool-scaling trap) versus SmaranAI's memory-informed root cause, verified runbook, and estimated minutes saved.

![Side-by-side comparison of Without Past Knowledge vs. With SmaranAI on a critical payments-api incident](docs/screenshots/03-scenario-c-comparison.png)
*Live Scenario C comparison inside `/incidents/INC-1530` (`payments-api`, `Critical`): SmaranAI benchmarks a stateless diagnosis (`Est. 28 min`) against Hindsight-backed investigation (`Est. 4.8 min` — **Saves ~23.2 min**), identifying `Redis connection timeouts causing cache bypass` instead of repeating failed pool scaling.*

2. **Sample Problems (`/simulations`) & Automatic Alerts (`/alerts`):**
   - **Scenario A (First Time Seen):** Investigates a slowdown with zero prior history.
   - **Scenario B (Matches Past Fix):** Recalls `INC-1042` and prioritizes the proven pool fix immediately.
   - **Scenario C (Avoids a Past Mistake):** Triggers the `INC-1098` failed-fix guardrail.
   - **Webhook Testing:** Fires realistic PagerDuty, Datadog, and GitHub Actions JSON payloads directly into `POST /api/incidents/webhook` for end-to-end automated triage.

---

## Security, Responsible AI & Testing

- **Human Approval Gate:** Any live remediation action requires explicit review (`Approve & Run` or `Skip Action`) before execution; skipped actions can record a reason for future learning.
- **No Inflated Metrics:** Dashboard counters and average fix-time benchmarks in `backend/src/services/metrics.ts` compute directly from tracked incidents and memory records.
- **Real Authentication:** User sign-up and login (`/api/auth/signup`, `/api/auth/login`, `/api/auth/me`) validate inputs, reject weak passwords or duplicate accounts, hash passwords with per-user salted `crypto.scryptSync`, and issue HMAC-signed session tokens.
- **Automated Verification:** `backend/test/agent.test.ts` verifies natural-language parsing, memory trace generation, human approval gates, feedback retention, summary report retention, memory recall, `/api/memory/reflect-brief`, `/api/incidents/webhook`, `/api/incidents/:id/compare-stateless`, and authentication checks end to end.

![SmaranAI enterprise light-mode Sign-In split screen](docs/screenshots/01-login-screen.png)
*Enterprise light-mode Sign-In experience (`Proven Fixes`, `Avoid Dead Ends`, `Continuous Memory`) backed by server-verified `crypto.scryptSync` and HMAC session authentication.*

---

## Try SmaranAI

- **GitHub Repository:** `https://github.com/deekshithagilla/SmaranAI`
- **Quick Start:** Run `npm run install:all`, configure `backend/.env` with your Hindsight and Groq keys (or run offline using the built-in mirror and fallback engine), run `npm test` and `npm run build`, then launch with `npm run start` or `docker compose up --build`.
