# Snip — AI-Powered URL Shortener Dashboard

A lightweight, internal URL-shortening platform: create short links, set optional expiry dates or custom aliases, monitor click analytics (daily volume, referrers, browser/device/country breakdowns), and manage everything from a dashboard.

## Live Demo

- **App**: https://url-shortener-dashboard-pi.vercel.app
- **API**: https://url-shortener-dashboard.onrender.com

**Login**
- Email: `admin@example.com`
- Password: `admin123`

```
url-shortener/
├── backend/    Node.js + Express + TypeScript + Prisma + PostgreSQL
├── frontend/   React 19 + TypeScript + Vite + Tailwind CSS
├── docs/       approach.md, architecture.md, tradeoffs.md, prompts.md
└── docker-compose.yml
```

## Quick start (Docker — recommended)

```bash
git clone <this-repo>
cd url-shortener
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000
- Postgres: localhost:5432

The backend runs `prisma migrate deploy` automatically on container start. Create the first login by running the seed script once the containers are up:

```bash
docker compose exec backend npm run seed
```

Default seeded credentials (unless overridden via env vars): `admin@example.com` / `ChangeMe123!` — **change this immediately** after first login by creating a new user directly in the database, since there is no in-app user-management UI in this version.

Full setup, environment variables, and manual (non-Docker) instructions are in **[SETUP.md](./SETUP.md)**.

## Feature summary

**Dashboard**

- Stat cards: total links, total clicks, active links, expired links
- Searchable, paginated links table (title, original URL, short URL, status, clicks, created date)
- Create / edit / disable-enable / delete (soft) / copy / view-analytics actions

**Analytics (per link)**

- Total clicks, daily click chart, top referrers, browser distribution, device distribution, country distribution

**Redirects**

- `GET /r/:shortCode` → 302 redirect, target <100ms
- Async click logging (timestamp, browser, OS, country via geo-IP, referrer) that never blocks the redirect
- Disabled and expired links return `410 Gone` with a clear message instead of redirecting

## API documentation

| Method | Endpoint                                  | Auth | Description                          |
| ------ | ----------------------------------------- | ---- | ------------------------------------ |
| POST   | `/api/auth/login`                         | —    | Log in, returns a JWT                |
| POST   | `/api/links`                              | JWT  | Create a short link                  |
| GET    | `/api/links?search=&page=&limit=&status=` | JWT  | Paginated, searchable list           |
| GET    | `/api/links/:id`                          | JWT  | Get one link                         |
| PATCH  | `/api/links/:id`                          | JWT  | Update title/URL/expiry/active state |
| DELETE | `/api/links/:id`                          | JWT  | Soft delete                          |
| GET    | `/api/links/:id/analytics`                | JWT  | Full analytics payload for a link    |
| GET    | `/api/dashboard/stats`                    | JWT  | Aggregate dashboard numbers          |
| GET    | `/r/:shortCode`                           | —    | Public redirect + click logging      |

All authenticated responses share one envelope:

```json
{ "success": true, "data": {}, "error": null, "meta": null }
```

## Tests

```bash
cd backend && npm test    # 12 tests — service unit tests + API integration tests (Jest + Supertest)
cd frontend && npm test   # 12 tests — component + validator unit tests (Vitest + Testing Library)
```

Both suites were run and passed, and both apps were production-built (`npm run build`), before this ZIP was generated.

## Documentation

See the `docs/` folder for the requirement-analysis process, system architecture, and the trade-offs made at this scope — `approach.md`, `architecture.md`, `tradeoffs.md`, `prompts.md`.
