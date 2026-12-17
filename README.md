# OpsMemory AI — Autonomous Incident Response Agent Powered by Hindsight (HackwithHyderabad 4.0)

> **"An AI incident-response engineer that remembers every production failure and learns from every resolution."**

[![Hackathon](https://img.shields.io/badge/HackwithHyderabad-4.0-2563eb.svg)](#hackathon-deliverables-checklist)
[![Built for Hindsight](https://img.shields.io/badge/Memory-Hindsight-4f46e5.svg)](https://hindsight.vectorize.io)
[![Official SDK](https://img.shields.io/badge/@vectorize--io/hindsight--client-0.10.2-blue)](https://www.npmjs.com/package/@vectorize-io/hindsight-client)
[![Theme](https://img.shields.io/badge/Theme-Strict%20Light-10b981.svg)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](LICENSE)

OpsMemory AI is a production-grade autonomous incident-response platform built for software engineering and SRE/DevOps teams. Unlike stateless chatbots or generic RAG tools that investigate every outage from scratch, **OpsMemory AI gets measurably smarter and faster over time because of persistent Hindsight memory**—retaining resolutions, engineer feedback, post-mortems, and critically, **past failed remediation attempts**.

---

## 🏛️ Architecture: Powered by `retain()`, `recall()`, and `reflect()`

```mermaid
flowchart LR
  A["Datadog / PagerDuty Webhook or UI Alert"] --> B["Express Backend & Groq LLM Orchestrator"]
  B -->|"recall() - TEMPR Search"| C[("Hindsight Bank: opsmemory-production")]
  C -->|"EXPERIENCE, FACT, OBSERVATION, OPINION"| D["Memory Trace + Negative Memory Guard"]
  D --> E["Calibrated Multi-Candidate Diagnosis"]
  E --> F["Stateless AI vs. Hindsight Comparison"]
  E --> G["Human Approval Gate (Approve / Reject)"]
  G --> H["Resolve & Capture SRE Feedback"]
  H -->|"retain() - Experience + Opinion"| C
  H --> I["Auto-Draft Post-Mortem"]
  I -->|"retain() - Fact / Runbook"| C
  C -->|"reflect() - Cross-Incident Synthesis"| J["Weekly SRE Intelligence Brief"]
```

```text
                       ┌──────────────────────────────────────────────────────────┐
                       │         OPSMEMORY WEB UI (Strict Light Theme)            │
                       │  • Weekly SRE Intelligence Brief (Hindsight reflect())   │
                       │  • Live Memory Trace + Stateless vs. Hindsight Compare   │
                       │  • Datadog / PagerDuty Webhook Simulator                 │
                       └────────────────────────────┬─────────────────────────────┘
                                                    │
                                                    ▼
                       ┌──────────────────────────────────────────────────────────┐
                       │      EXPRESS API + GROQ LLM ENGINE (openai/gpt-oss-120b) │
                       │  • /api/incidents/webhook  • /:id/compare-stateless      │
                       │  • /api/memory/reflect-brief • Fallback: qwen/qwen3-32b  │
                       └────────────────────────────┬─────────────────────────────┘
                                                    │
                                                    ▼
                       ┌──────────────────────────────────────────────────────────┐
                       │       HINDSIGHT MEMORY PLANE (`opsmemory-production`)    │
                       │  • recall()  -> Historical matches + Negative Memory     │
                       │  • reflect() -> Cross-incident SRE Intelligence Brief    │
                       │  • retain()  -> Experiences, Opinions & Post-Mortems     │
                       └──────────────────────────────────────────────────────────┘
```

---

## ⚡ 60-Second Live Demo Script (HackwithHyderabad 4.0)

Follow this exact flow during judging to prove **"Before vs. After Hindsight Memory"** in under a minute:

1. **0:00 – 0:10 | Sign In & Weekly SRE Intelligence Brief (`Dashboard`)**
   - Open the app and click **⚡ 1-Click Demo Sign In**.
   - Point to the header connectivity badge (**Live Hindsight Cloud/Server** vs. **Local Active Mirror** + **Groq `openai/gpt-oss-120b`**).
   - Expand the **Weekly SRE Intelligence Brief** banner at the top, synthesized by `GET /api/memory/reflect-brief` (`reflect()`), highlighting the recurring pattern, `INC-1098` guardrail, and MTTR trend.
2. **0:10 – 0:22 | Day 1 Cold Start (`Simulation Studio → Scenario A`)**
   - Launch **Scenario A: DB Pool Exhaustion (Day 1 - Zero Prior Memory)**.
   - Show the **Live Hindsight Memory Trace**: `0 Historical Matches`, so the agent investigates from first principles (`~14.8m` baseline MTTR).
3. **0:22 – 0:38 | Day 18 Hindsight Recall (`Simulation Studio → Scenario B`)**
   - Launch **Scenario B: DB Pool Exhaustion (Day 18 - Hindsight Recalled!)**.
   - Highlight the **Hindsight Memory Panel** recalling `INC-1042` (`>90%` relevance), proven fix (`Scale DB pool 100 → 150`), and the side-by-side **Without Memory vs. With Hindsight** card showing `-10.6m` MTTR saved.
4. **0:38 – 0:52 | Scenario C Negative Memory + Live Webhook (`Datadog Alert`)**
   - Launch **Scenario C: Failed Solution Memory** (or click **Fire Webhook Alert: `Datadog: redis-cluster Lock Contention`**).
   - Point out the **Without Memory vs. With Hindsight** comparison:
     - **Stateless Chatbot (No Memory)**: Falls into the `INC-1098` trap by recommending scaling `DB_POOL_MAX`.
     - **OpsMemory (With Hindsight)**: Recalls that DB pool scaling **FAILED** in `INC-1098`, fires the Negative Memory Filter, and routes directly to Redis cluster remediation!
5. **0:52 – 1:00 | Human Approval Gate & Post-Mortem Retention**
   - Click **Review & Authorize** to run the remediation safely, click **Resolve & Retain**, open **Draft Post-Mortem** $\rightarrow$ **Save to Hindsight** (`retain()`), and verify `MEMORY RETAINED` in the trace.

---

## 🎯 HackwithHyderabad 4.0 Judging Alignment

| Criteria | Weight | How OpsMemory AI Excels |
| :--- | :---: | :--- |
| **Innovation** | **30%** | Autonomous Datadog/PagerDuty webhook ingestion + real-time side-by-side **Stateless LLM vs. Hindsight Memory** comparison proving why memory prevents real outages. |
| **Use of Hindsight Memory** | **25%** | Uses `@vectorize-io/hindsight-client` (`retain`, `recall`, `reflect`) across `EXPERIENCE`, `FACT`, `OBSERVATION`, and `OPINION` records with live memory tracing and a Weekly SRE Intelligence Brief. |
| **Technical Implementation** | **20%** | Full-stack TypeScript monorepo with Groq (`openai/gpt-oss-120b` + `qwen/qwen3-32b` fallback), hardened JSON/function-calling retries, deterministic fallback engine, and automated integration tests. |
| **User Experience** | **15%** | Strict light-theme enterprise SRE console featuring a 60-second Before/After visual narrative, live webhook studio, and human-in-the-loop approval modals. |
| **Real-world Impact** | **10%** | Realistic PagerDuty/Datadog/GitHub Actions payloads, calibrated MTTR savings metrics, and human approval safety gates for production remediation. |

---

## 💻 Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS (Strict Light Theme Only), Recharts, Lucide Icons
- **Backend**: Node.js (v24), TypeScript, Express, Zod, SSE Streaming
- **Memory Plane**: `@vectorize-io/hindsight-client` (`^0.10.2`) connected to Hindsight Cloud / Docker (`ghcr.io/vectorize-io/hindsight:latest`) with resilient active mirror
- **LLM Inference**: Groq API (`openai/gpt-oss-120b` primary, `qwen/qwen3-32b` fallback) + OpenAI fallback + Deterministic SRE diagnostic engine

---

## 🛠️ Setup & Run Guide

### 1. Configure Environment Variables

Copy `.env.example` to `backend/.env` (or root `.env`) and fill in your keys as needed:

```env
PORT=3001
HINDSIGHT_API_URL=https://api.hindsight.vectorize.io   # or http://localhost:8888 for Docker
HINDSIGHT_API_KEY=your_hindsight_api_key
HINDSIGHT_BANK_ID=opsmemory-production

GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
GROQ_FALLBACK_MODEL=qwen/qwen3-32b
```

*(Note: If keys are omitted or offline, OpsMemory AI runs automatically in deterministic fallback + Local Active Mirror mode so demos never fail.)*

### 2. Install, Test, Build & Run

```bash
# Install all workspace, backend, and frontend dependencies
npm run install:all

# Run automated backend & HTTP route integration tests
npm test

# Start development servers concurrently (Frontend :5173 + Backend :3001)
npm run dev

# Or build & launch unified production server on port 3001
npm run build
npm run start
```

### 3. Docker Compose (Includes Official Hindsight Container)

```bash
docker compose up --build
```
- **Web Console**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:3001](http://localhost:3001)
- **Hindsight API**: [http://localhost:8888](http://localhost:8888)
- **Hindsight Control Plane UI**: [http://localhost:9999](http://localhost:9999)

---

## ✅ Hackathon Deliverables Checklist

- [x] **GitHub Repository**: Public codebase pushed to [`deekshithagilla/Microsoft-Hackathon`](https://github.com/deekshithagilla/Microsoft-Hackathon) with reproducible setup and `render.yaml` / `docker-compose.yml`.
- [ ] **Live Deployed Demo URL**: Deployed via Render Blueprint (`render.yaml`) or Vercel + Render and linked in hackathon submission.
- [x] **Hindsight Memory Explanation**: Documented `retain()`, `recall()`, and `reflect()` flows across `EXPERIENCE`, `FACT`, `OBSERVATION`, and `OPINION` types in `opsmemory-production`.
- [ ] **Team Member Technical Article**: Published article explaining how OpsMemory AI eliminates SRE "Incident Amnesia" using Hindsight (Negative Memory Guard + 70%+ MTTR reduction).
- [ ] **Social Media Post**: Published launch post tagging HackwithHyderabad 4.0 & Hindsight/Vectorize with screenshots/demo clip.
- [ ] **Demo Video (60–120s)**: Recorded walkthrough following the 60-Second Live Demo Script above showing Day 1, Day 18, Scenario C comparison, live webhook, and post-mortem retention.
