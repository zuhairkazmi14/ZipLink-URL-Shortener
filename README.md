# ZipLink: Production-Grade URL Shortener

ZipLink is a scale-optimized, highly available, and security-hardened URL shortening platform built using Clean Architecture. It is designed to sustain 10M+ URL mappings and millions of daily redirections with sub-200ms latency.

---

## Key Features

1. **Clean Architecture**: Strong isolation of pure domain rules from database adapters, caches, routers, and web frameworks.
2. **Sub-20ms Caching**: Redirection endpoints resolve instantly by fetching JSON metadata mappings from Redis cache before hitting PostgreSQL.
3. **Decoupled Analytics Ingestion**: Link redirect clicks are pushed asynchronously to a Redis list queue. A background worker pops, aggregates, and flushes data to the database in batches, protecting the redirect hot path.
4. **JWT Authentication & Security**: Password hashing with Bcrypt, access token verification, secure HTTP-only refresh tokens, and rate limits via Redis token buckets.
5. **Interactive Dashboard**: Modern SaaS styling using Next.js App Router and Tailwind CSS, featuring SVG analytics visualization graphs, client-side QR codes, and settings controls.
6. **Built-in Observability**: Express application logs are formatted in JSON. Host metrics, latency histograms, and cache hit ratios are exposed to Prometheus and Grafana.

---

## High-Level System Architecture

```
[Client] --> [Edge CDN] --> [Nginx Load Balancer] --> [API Gateway]
                                                           |
                                            +--------------+--------------+
                                            |                             |
                                      [App Server 1]                [App Server 2]
                                            |                             |
                       +--------------------+--------------------+--------+
                       |                    |                    |
                 [Redis Cache]        [Postgres DB]        [Redis Queue]
                 (Fast Lookup)      (Primary Schema)       (Visit Logs)
                                                                 |
                                                                 v
                                                         [Analytics Worker]
                                                                 |
                                                                 v
                                                        [Postgres Replica]
```

---

## Technical Stack

- **Backend**: Node.js, TypeScript, Express, Knex (SQL Builder), PostgreSQL, Redis.
- **Frontend**: Next.js, TypeScript, Tailwind CSS.
- **Observability**: Winston JSON Logging, Prometheus (prom-client), Grafana.
- **DevOps**: Docker, Docker Compose, GitHub Actions.
- **Testing**: Jest (Unit/Integration), Playwright (E2E), k6 (Performance).

---

## Repository Directory Structure

```
d:/Projects_New/System Design/URL_Shortner/
├── backend/                  # Express API Server
│   ├── src/
│   │   ├── domain/           # Business entities and invariants
│   │   ├── application/      # Interfaces & Usecases
│   │   ├── infrastructure/   # Repositories, Redis connection, services
│   │   └── presentation/     # Controllers, routers, middlewares
│   ├── Dockerfile
│   └── tsconfig.json
│
├── frontend/                 # Next.js Application
│   ├── src/
│   │   ├── app/              # Routes & Layout pages
│   │   ├── components/       # Layout parts (Navbar)
│   │   ├── context/          # State & Session management
│   │   └── utils/            # API client wrappers
│   └── Dockerfile
│
├── docs/                     # Comprehensive System Design documents
│   ├── database-design.md
│   ├── api-specification.md
│   └── scalability-roadmap.md
│
├── docker-compose.yml        # Multi-container local execution layout
├── prometheus.yml            # Telemetry metrics scraper rules
└── README.md                 # Project handbook
```

---

## Local Development Setup

### Prerequisite Checklist
- Docker & Docker Compose
- Node.js v20+ & npm

### Steps

1. **Clone & Initialize Project Environment**:
   Ensure a `.env` file is present in the root folder:
   ```env
   PORT=5000
   DATABASE_URL=postgres://postgres:supersecretpassword@db:5432/url_shortener
   REDIS_URL=redis://cache:6379
   JWT_SECRET=yourjwtsecretkeyreallylongandsecure123!
   JWT_REFRESH_SECRET=yourjwtrefreshsecretkeyreallylongandsecure456!
   APP_URL=http://localhost:3000
   ```

2. **Boot All Services**:
   Spin up Postgres, Redis, Prometheus, Grafana, and our application containers using Docker:
   ```bash
   docker-compose up -d --build
   ```

3. **Verify Health**:
   Check service endpoints:
   - Frontend UI: `http://localhost:3000`
   - Express Backend: `http://localhost:5000`
   - Backend Metrics: `http://localhost:5000/metrics`
   - Prometheus Dashboard: `http://localhost:9090`
   - Grafana Panels: `http://localhost:3001` (Default login: `admin` / `admin`)

---

## Running Test Suites

### Backend Unit Tests
Execute the isolated test suites verifying domain entities and use cases:
```bash
cd backend
npm run test
```
