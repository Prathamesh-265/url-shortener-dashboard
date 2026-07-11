# Approach

## How I approached this project

1. **Read the brief as two systems, not one.** A URL shortener dashboard is really two different workloads glued together: a low-latency public redirect path (must be fast, unauthenticated, high volume) and a normal CRUD/analytics admin app (can be slower, authenticated, low volume). I designed the backend so these two paths never block each other — the redirect handler resolves and returns the 302 immediately, and click logging (UA parsing + geo lookup + DB write) happens asynchronously afterward.

2. **Modeled the data first.** Two core tables (`Link`, `Click`) plus a `User` table for auth. `Link.shortCode` is the single uniqueness boundary — a custom alias isn't a separate concept from an auto-generated code, it's just a caller-supplied value for the same column. That collapsed what could have been two code paths into one, with a single conflict check.

3. **Built the backend bottom-up:** config → utils/middleware → validators → services → controllers → routes → app/server. Each layer only talks to the layer directly below it (controllers never touch Prisma directly, services never touch `req`/`res`). This keeps the business logic (services) testable in isolation, which is what the unit tests target.

4. **Built the frontend top-down from the two pages the brief specifies:** Dashboard (stats + table + create modal) and Analytics (charts per link). Shared primitives (Button, Input, Modal, Badge, Pagination, Toast) were extracted as soon as a second consumer needed them, not preemptively.

5. **Verified as I went**, not at the end: backend and frontend were typechecked, unit-tested, and production-built incrementally while writing this project, rather than as one final pass. This matches the brief's own "complete the feature → verify it works → fix bugs" loop.

## Key decisions

- **JWT auth, single-table users** — the brief asked for a simple login; a full role/permission system would be over-engineering for a single-team internal tool.
- **Denormalized `clickCount` on `Link`** — the dashboard stat cards and table need total clicks per link on every page load. Summing `Click` rows on every request doesn't scale; an atomic increment on write is the standard trade for read-heavy dashboards.
- **Soft delete via `deletedAt`** — as required. All list/get queries filter `deletedAt: null`; nothing is ever hard-deleted from the `links` table.
- **`ip-api.com` for geo-IP, with a local/private-IP fallback** — free, no API key, good enough accuracy for internal marketing analytics. See `tradeoffs.md` for the honest limitations.
