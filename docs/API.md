# API contract baseline

The existing prototype API remains separate from the target `/api/v1` contracts in [ARCHITECTURE.md](./ARCHITECTURE.md).

## Existing prototype endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Prototype health check |
| `GET` | `/api/trading-data?symbol=TATAMOTORS.NS&interval=15` | OHLCV history via `yfinance` |
| `GET` | `/api/signals/TATAMOTORS.NS?interval=15m&period=1mo` | EMA 5/20 crossover calculation |
| `GET` | `/api/stocks/search?q=TATA` | Prototype NSE symbol search |
| `GET` | `/api/scanner?limit=20&interval=15m` | Prototype scanner |

These routes do not execute trades and are not a real-time or authorized broker feed.

## Target conventions

- Prefix `/api/v1`, JWT access/refresh sessions and RBAC.
- Decimal strings for financial values and UTC ISO-8601 timestamps.
- Idempotency keys on mutating trade operations.
- Stable error envelope with correlation ID.
- Draft, approval, risk and execution state transitions enforced server-side.
- WebSocket heartbeat, sequence numbers and replay cursor.
- Ollama output is validated Pydantic data with no execution capability.
