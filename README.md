<div align="center">

# RECON-AGENT

**Autonomous Parallel Map-Reduce Competitive Intelligence Engine**

[![Python 3.12+](https://img.shields.io/badge/Python-3.12+-111111?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Map--Reduce-111111?style=flat-square)](https://langchain-ai.github.io/langgraph/)
[![Groq LPU](https://img.shields.io/badge/Groq-GPT--OSS%20%7C%20Qwen--3.8-111111?style=flat-square)](https://groq.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-SSE%20Streaming-111111?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-Bun%20Runtime-111111?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-111111?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis 7](https://img.shields.io/badge/Redis-7%20Cache-111111?style=flat-square&logo=redis&logoColor=white)](https://redis.io/)

*Decomposes market theses into concurrent search tracks, audits every claim against primary source URLs, and streams verified executive memos in real time.*

[Quick Start](#-quick-start-docker) · [Architecture](#-system-architecture) · [Model Routing](#-model--inference-routing) · [API Reference](#-api-endpoints) · [Project Structure](#-project-structure)

</div>

---

## ⚡ Core Capabilities

- **Dynamic Map-Reduce Fan-Out (`Send()`):** Decomposes any competitive thesis into 3–5 mutually exclusive research tracks (pricing, technical moat, enterprise readiness, customer sentiment) executed concurrently.
- **Zero-Hallucination Citation Auditing:** A dedicated **Fact-Checker (`qwen/qwen3.8-27b`)** strips any statistic or pricing tier lacking an explicit source URL and resolves cross-track contradictions before final synthesis.
- **Fail-Open Redis Cache-Aside:** Caches normalized DuckDuckGo search payloads for 24 hours (`recon:ddg:<sha256>`) behind an `asyncio.Semaphore(3)` throttle—falling back seamlessly to live web retrieval if Redis is unavailable.
- **Durable PostgreSQL Checkpointing & Archive:** Persists LangGraph execution state via `AsyncPostgresSaver` and stores completed briefs in `recon_reports` for instant recall in the slide-over **Intelligence Archive** drawer.
- **Interactive DAG & Telemetry UI:** Streams Server-Sent Events (`text/event-stream`) from FastAPI into a Next.js + `motion` pipeline graph with clickable node inspection, live stopwatch, and one-click `.md` export.

---

## 🏗 System Architecture

```mermaid
flowchart LR
    User([Target Query]) --> API[FastAPI SSE<br/>POST /api/analyze]
    API --> Planner["Node 01: Planner<br/>GPT-OSS-120B"]

    Planner -- "Send() Fan-Out" --> W1["Worker 01<br/>GPT-OSS-20B"]
    Planner -- "Send() Fan-Out" --> W2["Worker 02<br/>GPT-OSS-20B"]
    Planner -- "Send() Fan-Out" --> W3["Worker 03<br/>GPT-OSS-20B"]
    Planner -- "Send() Fan-Out" --> W4["Worker 04<br/>GPT-OSS-20B"]

    W1 & W2 & W3 & W4 <--> Cache[(Redis 7 Cache<br/>24h TTL)]
    Cache <-- "Cache Miss" --> DDG((DuckDuckGo<br/>Semaphore: 3))

    W1 & W2 & W3 & W4 -- "operator.add" --> Auditor["Node 03: Fact-Checker<br/>Qwen-3.8-27B"]
    Auditor --> Writer["Node 04: Report Writer<br/>GPT-OSS-120B"]
    Writer --> PG[(PostgreSQL 16<br/>Checkpoints & Reports)]
    Writer -- "SSE Stream" --> UI([Next.js Console])
```

---

## 🧠 Model & Inference Routing

Each run executes in **4 sequential network waves** ($N + 3$ Groq API calls for $N$ parallel tracks):

| Wave | Pipeline Node | Groq Model | Reasoning Config | Role |
| :--- | :--- | :--- | :--- | :--- |
| **1** | `planner` | `openai/gpt-oss-120b` | `effort="medium"` | Structured Pydantic decomposition into 3–5 non-overlapping search vectors. |
| **2** | `research_worker` ($\times N$) | `openai/gpt-oss-20b` | `effort="low"` | Concurrent web retrieval + fact extraction with mandatory inline source URLs. |
| **3** | `fact_checker` | `qwen/qwen3.8-27b` | `effort="default"`, `format="hidden"` | Audits combined briefs, strips uncited claims, and resolves contradictions. |
| **4** | `report_writer` | `openai/gpt-oss-120b` | `effort="low"` | Synthesizes verified facts into a structured GFM Markdown comparison memo. |

---

## 🚀 Quick Start (Docker)

### 1. Configure Environment Variables

Create `backend/.env` from the example template and add your [Groq API Key](https://console.groq.com/keys):

```bash
cp backend/.env.example backend/.env
```

```env
GROQ_API_KEY=gsk_your_groq_api_key_here
DATABASE_URL=postgresql://recon:reconpass@postgres:5432/recon_db
REDIS_URL=redis://redis:6379/0
```

### 2. Launch Full Stack

Build and start **PostgreSQL 16**, **Redis 7**, **FastAPI**, and **Next.js (Bun)** from the repository root:

```bash
docker compose up --build -d
```

### 3. Access Services

| Service | URL | Description |
| :--- | :--- | :--- |
| **Frontend Console** | `http://localhost:3000` | Interactive Map-Reduce DAG stage, report viewer & archive drawer |
| **Backend API Docs** | `http://localhost:8000/docs` | OpenAPI / Swagger documentation |
| **Health Check** | `http://localhost:8000/health` | Verifies live connectivity to PostgreSQL and Redis |

<details>
<summary><b>💻 Local Development (Without Docker)</b></summary>

#### Prerequisites
- **Python 3.12+** with [`uv`](https://docs.astral.sh/uv/)
- **Bun 1.1+** (`irm bun.sh/install.ps1 | iex` on Windows or `curl -fsSL https://bun.sh/install | bash` on macOS/Linux)
- Running local instances of PostgreSQL 16 and Redis 7 (update `backend/.env` to use `localhost`)

#### 1. Start Backend
```bash
cd backend
uv sync
uv run uvicorn api.main:app --reload --port 8000
```

#### 2. Start Frontend
```bash
cd frontend
bun install
bun run dev
```

#### 3. Run CLI Smoke Test (Optional)
```bash
cd backend
uv run python run_cli.py
```

</details>

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns `{"status": "ok", "postgres": true, "redis": true}`. |
| `POST` | `/api/analyze` | Accepts `{"query": "..."}` and streams SSE JSON events (`planner` → `research_worker` → `fact_checker` → `report_writer` → `done`). |
| `GET` | `/api/reports` | Lists persisted competitive intelligence briefs ordered by newest first (`?limit=25`). |
| `GET` | `/api/reports/{id}` | Fetches full Markdown report, verified fact sheet, and track metadata for a saved report UUID. |

<details>
<summary><b>🔍 Sample SSE Stream Payload</b></summary>

```text
data: {"node": "planner", "thread_id": "...", "angles": [{"topic": "Pricing & Packaging", "query": "...", "goal": "..."}]}

data: {"node": "research_worker", "thread_id": "...", "completed_topic": "Pricing & Packaging"}

data: {"node": "fact_checker", "thread_id": "...", "status": "Claims verified and contradictions resolved"}

data: {"node": "report_writer", "thread_id": "...", "final_report": "## Executive Summary\n..."}

data: {"node": "done", "report_id": "550e8400-e29b-41d4-a716-446655440000", "duration_ms": 14250}
```

</details>

---

## 📂 Project Structure

```text
recon-agent/
├── docker-compose.yml              # Orchestrates Postgres, Redis, FastAPI & Next.js
├── README.md
├── backend/
│   ├── Dockerfile                  # Python 3.12 + uv production container
│   ├── pyproject.toml              # Backend dependencies & Hatchling build config
│   ├── run_cli.py                  # Standalone CLI runner for quick graph testing
│   ├── api/
│   │   └── main.py                 # FastAPI lifespan, SSE streaming & report history routes
│   └── src/recon_agent/
│       ├── config.py               # Groq LLM registry & DuckDuckGo semaphore
│       ├── state.py                # OverallState, WorkerState & Pydantic ResearchPlan
│       ├── prompts.py              # System prompts for Planner, Worker, Auditor & Writer
│       ├── tools.py                # Cache-aside DuckDuckGo search wrapper
│       ├── cache.py                # Fail-open Redis client & SHA-256 query hashing
│       ├── db.py                   # AsyncPG pool & recon_reports persistence layer
│       ├── graph.py                # StateGraph assembly & Send() Map-Reduce routing
│       └── nodes/
│           ├── planner.py          # Strategic query decomposition
│           ├── worker.py           # Parallel web extraction with tool-call fallback
│           ├── auditor.py          # Citation verification & contradiction resolution
│           └── writer.py           # Executive GFM Markdown synthesis
└── frontend/
    ├── Dockerfile                  # Multi-stage oven/bun standalone Next.js container
    ├── next.config.ts              # Standalone output configuration
    └── src/
        ├── app/
        │   ├── layout.tsx          # Plus Jakarta Sans & JetBrains Mono typography
        │   ├── globals.css         # Tailwind v4 & iridescent aurora mesh styles
        │   └── page.tsx            # Main console, SSE consumer & archive state
        ├── components/
        │   ├── Navbar.tsx          # Top navigation bar & archive trigger
        │   ├── AuroraStage.tsx     # Interactive Map-Reduce DAG & node inspector
        │   ├── ReportView.tsx      # GFM Markdown renderer with Copy & .md Export
        │   └── HistoryDrawer.tsx   # Spring-animated PostgreSQL report archive drawer
        └── types/
            └── events.ts           # TypeScript contracts for SSE & report payloads
```

---

## 🛠 Troubleshooting

- **DuckDuckGo Rate Limits (`202 Ratelimit`):** `tools.py` automatically staggers requests with `asyncio.Semaphore(3)` and caches hits in Redis for 24 hours. If running repeated tests without Redis, allow a few seconds between runs.
- **Groq `401 Invalid API Key`:** Ensure `backend/.env` has no extra quotes or trailing spaces around `GROQ_API_KEY`.
- **Docker Build Fails on Missing `public/`:** Verify `frontend/public/.gitkeep` exists before building `frontend/Dockerfile`.