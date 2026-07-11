# Trade-offs

Honest notes on what was traded for what, and what a larger version of this project would do differently.

## Denormalized `clickCount` vs. always aggregating `Click`

**Chose:** an integer column on `Link`, incremented atomically on every click.
**Trade-off:** it can theoretically drift from `COUNT(*) FROM clicks WHERE linkId = ...` if a write ever partially fails outside the transaction. In practice the increment lives in the same DB transaction as the click insert, so drift only happens if someone manually edits rows.
**Alternative considered:** compute click counts on read via `COUNT`/`GROUP BY`. Rejected because the dashboard table and stat cards are read far more often than links are clicked, and a full table scan per page load doesn't scale past a few thousand clicks.

## Free geo-IP lookup (`ip-api.com`) vs. a paid/self-hosted MaxMind database

**Chose:** a free, keyless HTTP API with a 1.5s timeout and graceful fallback to "Unknown".
**Trade-off:** rate-limited (45 req/min on the free tier), adds network latency to click logging (though not to the redirect itself, since it's async), and city-level accuracy is weaker than a paid GeoIP database.
**Alternative considered:** bundling a MaxMind GeoLite2 database file for local lookups. Rejected for this scope — it adds a binary asset, a licensing step, and a periodic update job for what's explicitly described as "any free API or mock implementation."
**If this needed to scale:** swap `geo.service.ts` for a local MaxMind lookup; the service's function signature (`resolveCountry(ip): Promise<string>`) doesn't change, so nothing above it needs to know.

## JWT in localStorage vs. httpOnly cookies

**Chose:** JWT returned on login, stored in `localStorage`, attached via an axios interceptor.
**Trade-off:** vulnerable to XSS-based token theft in a way httpOnly cookies aren't. Acceptable for a single-team internal tool with a small, trusted admin surface; not acceptable as-is for a public-facing product.
**If this needed to harden:** move to httpOnly, `SameSite=Strict` cookies issued by the backend, with CSRF tokens on state-changing requests.

## Soft delete everywhere vs. a dedicated audit/event log

**Chose:** a single `deletedAt` timestamp per row, as the brief requires.
**Trade-off:** you can tell _that_ a link was deleted, but not _when it changed_ before that (no history of edits, no "who changed the expiry date" trail).
**If this needed compliance-grade auditing:** add an `AuditLog` table capturing before/after JSON on every mutation, or use Postgres logical replication / a CDC pipeline.

## Single denormalized dashboard-stats query vs. a pre-aggregated materialized view

**Chose:** `getDashboardStats()` runs three `COUNT` queries plus one `SUM` aggregate, all indexed, on every dashboard load.
**Trade-off:** fine at the scale implied by "internal marketing campaigns" (hundreds to low thousands of links). At high link/click volume this would start to show up in p95 latency.
**If this needed to scale:** a scheduled job (or Postgres materialized view refreshed on a timer) that pre-computes the dashboard numbers, read by the API instead of computed live.

## No background job queue for click processing

**Chose:** click logging runs as an unawaited async function directly in the request process.
**Trade-off:** under very high redirect traffic, this competes for the same Node event loop and DB connection pool as the redirect logic itself, and a burst of clicks has no back-pressure or retry mechanism.
**If this needed to scale:** push click events onto a queue (SQS, BullMQ/Redis, Kafka) and process them in a separate worker, decoupling ingestion from redirect throughput entirely.

## No React state management library

**Chose:** local `useState`/`useEffect` per page, refetching after mutations.
**Trade-off:** some duplicate fetches (dashboard refetches both stats and links after every mutation) that a normalized cache (React Query, SWR, Redux Toolkit Query) would dedupe and cache automatically.
**Why:** at two pages and five resource types, a data-fetching library is the more maintainable long-term choice once the app grows past this scope — but for the current scope it's the "unnecessary abstraction" the brief warns against. This is the single decision I'd revisit first if the app grew.
