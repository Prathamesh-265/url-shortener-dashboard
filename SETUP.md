# Setup Guide

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL 16 (or Docker, which provides it for you)
- Docker + Docker Compose (recommended path)

---

## Option A — Docker Compose (recommended)

1. From the repo root:
   ```bash
   docker compose up --build
   ```
   This starts Postgres, runs `prisma migrate deploy`, and starts both the backend (port 4000) and the frontend (port 5173, served by nginx).

2. Seed the first admin user:
   ```bash
   docker compose exec backend npm run seed
   ```
   Prints the seeded email/password to the container logs (defaults: `admin@example.com` / `ChangeMe123!`, overridable via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` environment variables).

3. Visit http://localhost:5173 and log in.

4. To stop: `docker compose down` (add `-v` to also delete the Postgres volume).

### Overriding Docker environment variables
Create a `.env` file at the repo root (docker-compose reads it automatically):
```bash
JWT_SECRET=a-long-random-production-secret
CORS_ORIGIN=http://localhost:5173
BASE_URL=http://localhost:4000
VITE_API_URL=http://localhost:4000
VITE_REDIRECT_BASE_URL=http://localhost:4000
```

---

## Option B — Manual / local development

### 1. Database

Start a local PostgreSQL instance and create a database:
```sql
CREATE DATABASE url_shortener;
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env: set DATABASE_URL to your local Postgres connection string
npm install
npx prisma migrate dev --name init
npm run seed
npm run dev
```
Backend runs on `http://localhost:4000` (health check: `GET /health`).

### 3. Frontend

In a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### 4. Log in
Use the credentials printed by `npm run seed` (default `admin@example.com` / `ChangeMe123!`).

---

## Environment variables reference

### Backend (`backend/.env`)
| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | `development` \| `production` \| `test` | `development` |
| `PORT` | API port | `4000` |
| `DATABASE_URL` | Postgres connection string | `postgresql://postgres:postgres@localhost:5432/url_shortener?schema=public` |
| `JWT_SECRET` | Secret used to sign JWTs — **must** be changed for production | `long-random-string` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5173` |
| `BASE_URL` | Public base URL used to build short links | `http://localhost:4000` |
| `GEO_API_URL` | Geo-IP lookup service base URL | `http://ip-api.com/json` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` | Used only by `npm run seed` | — |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:4000` |
| `VITE_REDIRECT_BASE_URL` | Base URL used to display/copy short links | `http://localhost:4000` |

---

## Database setup & migrations

- Create a new migration after changing `backend/prisma/schema.prisma`:
  ```bash
  npx prisma migrate dev --name <description>
  ```
- Apply pending migrations in production/CI (no schema drift check, non-interactive):
  ```bash
  npx prisma migrate deploy
  ```
- Inspect data with Prisma Studio:
  ```bash
  npx prisma studio
  ```

---

## Build commands

```bash
# Backend
cd backend && npm run build   # compiles TypeScript to dist/ and generates the Prisma client
cd backend && npm start       # runs the compiled server from dist/

# Frontend
cd frontend && npm run build  # type-checks and outputs a production build to dist/
cd frontend && npm run preview
```

## Running tests

```bash
cd backend && npm test    # Jest + Supertest
cd frontend && npm test   # Vitest + Testing Library
```

---

## Deployment steps (outline)

1. Provision a PostgreSQL instance and set `DATABASE_URL` accordingly.
2. Build and push both Docker images (`backend/Dockerfile`, `frontend/Dockerfile`) to your registry, or deploy `docker-compose.yml` directly to a single host.
3. Set `JWT_SECRET` to a strong, unique production value — never reuse the development default.
4. Set `CORS_ORIGIN` to your actual frontend domain, and `BASE_URL` to the domain your `/r/:shortCode` redirects are served from.
5. Run `npx prisma migrate deploy` against the production database (the backend container does this automatically on startup).
6. Run the seed script once to create the first admin login, then rotate that password immediately from a direct DB update — no in-app user-management UI exists in this version.
7. Point your DNS / load balancer at the frontend (static, can sit behind a CDN) and the backend (must stay a live Node process for the redirect and API routes).
