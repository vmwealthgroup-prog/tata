# TATA — Trade Automation & Terminal Assistant

> **Safety status: scaffold only.** The repository has a market-data/dashboard prototype. The architecture documentation and local infrastructure are foundations; they do not add live trading or a live broker adapter.

## Start here

- [Architecture, repository structure, API contracts, and UI plan](docs/ARCHITECTURE.md)
- [Local stack and environment variables](.env.example)
- [Milestones and production-hardening roadmap](docs/ROADMAP.md)
- [Netlify frontend deployment setup](docs/NETLIFY.md)
- [API contract baseline](docs/API.md)

## Local infrastructure

1. Copy `.env.example` to `.env`. Replace development-only values before exposing any service; never commit `.env`.
2. Start with `docker compose up --build`.
3. API: `http://localhost:8000/docs`; existing UI: `http://localhost:3000`.
4. Apply migrations: `docker compose exec backend alembic -c alembic.ini upgrade head`.
5. Ollama is optional and requires `--profile ai`; pull a model explicitly after starting it.

The current UI is Next.js, not the planned Vite application. Compose and migration scaffolding are a starting point, not a claim that the full product is implemented. The existing market-data provider is not guaranteed real-time or authorized for production use.

## Safety boundaries

- `TRADING_MODE=paper` and `LIVE_TRADING_ENABLED=false` are the defaults.
- No broker credentials or live broker adapter are included.
- The Ollama model is an untrusted research assistant. It must not receive broker credentials or direct order tools.
- Live trading must remain disabled until a separately reviewed execution adapter enforces authenticated human approval, risk checks, auditability, idempotency, reconciliation, and kill-switch behavior.

See the [go-live checklist](docs/ROADMAP.md#go-live-checklist) before any live-trading work.
