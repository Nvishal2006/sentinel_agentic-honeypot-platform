# Sentinel Backend Architecture Design
**Target Environment:** Python 3.10+, FastAPI, Docker, Redis, PostgreSQL.

## 1. System Overview
The backend serves as the orchestrator for the Honeypot. It exposes a public webhook for incoming messages (SMS/WhatsApp/Telegram gateways) and manages the asynchronous AI agent loop.

## 2. Core Components

### A. API Gateway (FastAPI)
- **Framework:** FastAPI
- **Auth:** `X-API-KEY` header validation middleware.
- **Endpoints:**
  - `POST /v1/webhook/message`: Receives incoming message payload.
  - `GET /v1/sessions/{id}`: Dashboard polling/socket connection.
  - `POST /v1/admin/configure`: Update persona settings.

### B. Session Manager (Redis + Postgres)
- **State Machine:** Uses Redis for hot session state (Locking to prevent race conditions).
- **Persistence:** PostgreSQL for long-term storage of logs and intelligence.
- **Ordering:** Ensures messages are processed sequentially using timestamps.

### C. Async Task Queue (Celery/Arq)
- Decouples the webhook response from the AI processing.
- **Flow:**
  1. Webhook receives message -> Pushes to Redis Queue -> Returns 200 OK.
  2. Worker picks up message.
  3. Worker calls `ScamDetectionService`.
  4. If Scam > Threshold: Worker calls `AgentService` -> Generates Reply.
  5. Worker calls `IntelligenceExtractionService`.
  6. Worker sends Reply via Gateway (Twilio/WhatsApp API).

### D. Service Layer (Python Modules)
- **`scam_detector.py`**: Hybrid logic. 
  - Regex pre-filter (Fast).
  - LLM Analysis (Gemini Flash) for semantic intent.
- **`agent_engine.py`**: Manages the persona context window.
  - Truncates history to fit token limits.
  - Injects dynamic system prompts based on `scam_type`.
- **`intel_extractor.py`**: Post-processing logic.
  - Uses `pydantic` models to structure extracted data (UPI, URL).

### E. Callback System
- A dedicated background worker monitors session termination criteria.
- Criteria: "Stop" command, timeout (24h), or explicit Agent "Goodbye".
- Triggers `POST https://hackathon.guvi.in/api/updateHoneyPotFinalResult` with retry logic (Exponential backoff).

## 3. Security
- **Data Masking:** PII is hashed or masked before storage in UI logs.
- **Rate Limiting:** IP-based throttling on the webhook.
- **Input Sanitization:** Prevent prompt injection attacks against the Agent LLM.

## 4. Deployment
- **Containerization:** Docker Compose for API, Worker, Redis, DB.
- **Orchestration:** Kubernetes (K8s) for scaling workers based on load.
