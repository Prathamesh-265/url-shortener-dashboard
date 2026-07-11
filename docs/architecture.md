# Architecture

## System overview

```
┌──────────────┐        HTTPS/JSON        ┌───────────────────┐        SQL        ┌────────────┐
│  React SPA   │  ───────────────────────▶ │  Express API       │ ─────────────────▶ │ PostgreSQL │
│ (dashboard)  │ ◀─────────────────────── │  (Node.js/TS)       │ ◀───────────────── │            │
└──────────────┘                           └───────────────────┘                    └────────────┘
                                                    │  ▲
                                        302 redirect│  │async click write
                                                    ▼  │
                                            ┌───────────────────┐
                                            │  End user's        │
                                            │  browser (GET /r)  │
                                            └───────────────────┘
                                                    │
                                                    ▼
                                            ┌───────────────────┐
                                            │  ip-api.com         │ (geo lookup, best-effort)
                                            └───────────────────┘
```

## Backend layering

```
routes        → maps HTTP verb + path to a controller, attaches middleware (auth, validation, rate limit)
controllers   → thin: pull data off req, call a service, shape the HTTP response
services      → all business logic and Prisma queries live here; framework-agnostic
validators    → Zod schemas, run by the `validate` middleware before controllers ever see the request
middleware    → requireAuth (JWT), validate, rateLimiter, errorHandler
utils         → AppError hierarchy, consistent API envelope, asyncHandler wrapper
```

This separation means: services can be unit tested with Prisma mocked out (see `tests/links.service.test.ts`), and controllers/routes can be integration tested with supertest against the real Express app (see `tests/auth.api.test.ts`) without a live database, since deep logic isn't duplicated in the controller.

## Request paths

### Admin CRUD (`/api/*`)

`Router → apiLimiter → requireAuth → validate(zodSchema) → controller → service → Prisma → PostgreSQL`
All responses use one envelope: `{ success, data, error, meta }`, so the frontend has exactly one shape to unwrap.

### Public redirect (`/r/:shortCode`)

`Router → redirectLimiter → controller → service.resolveRedirect()`

1. Looks up the link by `shortCode` (indexed, single query).
2. Checks `isActive` and `expiresAt` in memory — no extra query.
3. Issues the 302 **immediately**.
4. _After_ the redirect is sent, `logClick()` runs unawaited: parses the User-Agent, resolves the country (1.5s timeout, falls back to "Unknown"), and writes the `Click` row + increments `Link.clickCount` in a single transaction. A failure here never surfaces to the end user — it's logged and swallowed.

This is the deliberate choice behind the brief's <100ms redirect requirement: the slowest part of the whole flow (external geo-IP call) is structurally incapable of blocking the redirect.

## Frontend structure

```
pages/          route-level components (Login, Dashboard, Analytics) — own their data fetching
components/ui/  framework-level primitives with no domain knowledge (Button, Modal, Input, Badge...)
components/links, components/analytics   domain components built from ui/ primitives
api/            one file per resource, thin axios wrappers, single source of truth for endpoints
context/        AuthContext (token + user in localStorage, attached via axios interceptor)
lib/            zod schemas (form validation) + small pure utils (date formatting, clipboard, etc.)
```

State is intentionally simple: `useState`/`useEffect` per page, no global store. At this scope (two pages, a handful of resources) a state management library would be the "unnecessary complexity" the brief explicitly warns against.

## Database schema

See `backend/prisma/schema.prisma` for the source of truth. Summary:

- **User** — `id, email (unique), passwordHash, name, createdAt, updatedAt`
- **Link** — `id, title, originalUrl, shortCode (unique, indexed), isCustomAlias, isActive, expiresAt, clickCount, createdAt, updatedAt, deletedAt (soft delete, indexed)`
- **Click** — `id, linkId (FK → Link), timestamp, browser, os, device, country, referrer` — indexed on `(linkId, timestamp)` for the analytics queries that group by link and time.

## Deployment topology (docker-compose)

Three services: `postgres` (with a healthcheck gating backend startup), `backend` (runs `prisma migrate deploy` on boot, then starts the API), `frontend` (static build served by nginx, with SPA fallback routing). All configurable via environment variables — see `SETUP.md`.
