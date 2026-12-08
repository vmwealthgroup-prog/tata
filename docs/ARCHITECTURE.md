# Architecture foundation

This document captures the initial product structure and contracts. It is an architecture plan, not a statement that all services are implemented.

## 1. System diagram

```mermaid
flowchart LR
  UI[React terminal UI] <-->|REST + WebSocket| API[FastAPI terminal API]
  API --> PG[(PostgreSQL)]
  API <--> R[(Redis)]
  R --> W[Isolated strategy / job workers]
  MD[Authorized market-data adapter] --> R
  R --> STRAT[Strategy engine]
  STRAT --> RISK[Risk engine]
  RISK --> TICKET[Draft order ticket]
  TICKET --> HUMAN[Human approval gate]
  HUMAN --> EXEC[Execution service]
  EXEC --> PA[Paper broker]
  EXEC -. feature-flagged; not enabled .-> BA[Broker adapter interface]
  EXEC --> LEDGER[Portfolio & accounting]
  API --> AG[Agent service: retrieval + validated proposals]
  AG <-->|HTTP, no broker credentials| OLLAMA[User-managed Ollama]
  API --> AUDIT[Append-only audit/event records]
  R -. Redis Streams abstraction; Kafka-compatible interface .-> BUS[Event bus]
```

**Trust boundary:** Agent proposals and strategy signals are untrusted inputs. Only risk and execution services may advance an order. A live order additionally requires a valid, user-bound approval and enabled live configuration. The model never calls broker APIs.

## 2. Target repository structure

```text
.
├── backend/
│   ├── app/
│   │   ├── api/v1/              # REST and WebSocket routers
│   │   ├── core/                # settings, auth, RBAC, logging, correlation IDs
│   │   ├── db/                   # SQLAlchemy session and repositories
│   │   ├── domain/               # entities, events, order state machine
│   │   ├── services/             # risk, execution, accounting, agent, market data
│   │   ├── adapters/             # Redis Streams, provider and broker ports/adapters
│   │   ├── strategies/           # registry and isolated implementations
│   │   └── worker.py
│   ├── migrations/versions/
│   ├── tests/unit/ integration/
│   ├── Dockerfile
│   ├── alembic.ini
│   └── requirements.txt
├── frontend/                     # existing Next.js prototype
├── docs/ARCHITECTURE.md
├── docker-compose.yml
├── .env.example
└── .github/workflows/
```

## 3. Database and migration policy

The initial migration creates foundational identity, instrument, strategy, signal, risk, approval, draft-ticket, order, order-event, audit, kill-switch, and candle tables. It uses PostgreSQL UUIDs, UTC `timestamptz`, JSONB payloads, idempotency uniqueness, and indexes.

Planned additional tables: `sessions`, `permissions`, `exchanges`, `market_status`, `ticks`, `corporate_actions`, `strategy_params`, `strategy_runs`, `fills`, `positions`, `holdings`, `trades`, `cash_ledger`, `pnl_snapshots`, `alerts`, `notifications`, `broker_credentials_encrypted`, `backtests`, `backtest_results`, and `performance_metrics`.

Use `Decimal` and PostgreSQL `NUMERIC`, never binary floating point for money. Audit logs, order events, fills, and ledger entries are append-only. Mutable configuration may use soft deletion; financial history may not.

## 4. Backend API contracts (v1 target)

All endpoints use `/api/v1`. Money and quantity values are JSON decimal strings. Errors use `{ "code", "message", "correlation_id", "details" }`. Order creation creates a draft only.

| Method | Path | Purpose / safety |
| --- | --- | --- |
| `GET` | `/health` | Liveness/readiness |
| `GET` | `/instruments?query=` | Search authorized instrument master |
| `GET` | `/market/{instrument_id}/candles` | Historical OHLCV with freshness metadata |
| `GET/POST` | `/watchlists` | Read or configure watchlists |
| `GET` | `/portfolio/summary` | Positions, holdings, P&L, risk snapshot |
| `GET` | `/orders` | Filtered order history |
| `POST` | `/order-tickets` | Create draft; idempotency and explicit values required |
| `POST` | `/order-tickets/{id}/approval-requests` | Request human approval; never submits |
| `POST` | `/approvals/{id}/approve` | Human decision bound to exact ticket version and expiry |
| `POST` | `/orders/{id}/cancel` | Cancellation through execution service |
| `GET/PUT` | `/risk/limits` | Owner-managed validated limits |
| `POST` | `/kill-switch` | Disable new live submissions; role-gated and audited |
| `POST` | `/backtests` | Launch deterministic backtest |
| `POST` | `/agent/proposals` | Validated research/draft response only |
| `WS` | `/api/v1/stream` | Sequenced heartbeat/replay WebSocket |

Order states are draft, pending approval, approved, submitted, accepted, partially filled, filled, with rejected/cancelled/expired/failed alternatives. Every transition is immutable.

## 5. Frontend plan

- Always-visible PAPER/BACKTEST/LIVE mode badge; live mode is disabled by default.
- Watchlists and instrument search, chart with timeframes, depth/bid/ask/VWAP/OHLC, order ticket, and bottom positions/orders/trades/log tabs.
- Portfolio, exposure, margin, limits, kill switch, strategies, backtests, approvals, audit, and Ollama research pages.
- Typed API client, TanStack Query, a UI store, and reconnecting/replaying WebSocket client.

The existing Next.js app remains the MVP baseline; React/Vite migration is a separate milestone.

## 6. Implementation milestones

1. Foundation: settings, Compose, health, migration baseline, CI, auth/RBAC design, paper-only startup tests.
2. Market data/realtime: authorized provider port, normalization, candle storage, Redis Streams abstraction, WebSocket replay, chart/watchlists.
3. Paper execution: paper broker, state machine, idempotency, fills, Decimal accounting, reconciliation and audit.
4. Risk/approval: limits, market hours/freshness, human approval, first-N/threshold gates, kill switch; ≥80% target for safety/execution/accounting logic.
5. Strategies/backtesting: EMA crossover, RSI mean reversion, ATR breakout, deterministic simulation, costs/slippage, metrics and no-lookahead tests.
6. Terminal UI: React/Vite migration, accessible broker-style pages and Playwright coverage.
7. Ollama: streaming, retrieval, strict Pydantic schemas/tool allowlist, refusal on missing fields, zero execution tools.
8. Live broker gate: authorized adapter only, envelope encryption, sandbox reconciliation, external review, staged rollout, and complete go-live checklist.
