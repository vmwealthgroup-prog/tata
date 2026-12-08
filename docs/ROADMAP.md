# Roadmap

## MVP

1. Foundation and CI.
2. Market-data ingestion and realtime streaming.
3. Watchlists and portfolio dashboard.
4. Paper broker and order lifecycle.
5. Strategy engine and three sample strategies.
6. Risk engine, approvals, audit and kill switch.
7. Backtesting and reports.
8. Ollama agent with draft-only tools.
9. React/Vite terminal UI.
10. Live broker adapter only behind a feature flag after external and operational review.

## Production hardening

- Managed PostgreSQL/Redis, HA, backups and restore drills.
- KMS envelope encryption and secret rotation.
- SSO/MFA, session revocation, fine-grained RBAC, CSRF/CORS review and tamper-evident audit export.
- Broker/provider contract tests and reconciliation.
- Strategy sandboxing/resource quotas.
- Formal live-approval policy and kill-switch drills.
- Regulatory, tax, broker and jurisdiction review by qualified professionals.

## Go-live checklist

- [ ] Live mode remains disabled by default and fails closed.
- [ ] Authorized broker and data agreements are complete.
- [ ] Model and strategy cannot bypass risk or human approval.
- [ ] Paper/shadow, partial-fill, retry, stale-price and outage testing passes.
- [ ] Limits cover notional, concentration, daily loss, consecutive loss, rate, hours, margin, spread and freshness.
- [ ] Approval is authenticated, ticket-version-bound and expiring.
- [ ] Kill switch stops live submission immediately and has been exercised.
- [ ] Secrets use envelope encryption; logs contain no credentials or tokens.
- [ ] Backups, replay and audit export are proven.
- [ ] Independent security and operational reviews pass.

**This scaffold does not authorize live trading.**
