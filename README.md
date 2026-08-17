# Product Catalog API

REST API for managing products. Built with TypeScript, Fastify, and PostgreSQL.

Stack choice: Postgres handles a few hundred k products fine, and category/price filters map cleanly to indexed queries. Reads are expected to dominate, so listing uses cursor pagination instead of OFFSET.

## Setup

```bash
cp .env.example .env
npm install
```

**Postgres (local)**

```bash
brew services start postgresql@16

export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
psql postgres -c "CREATE ROLE catalog WITH LOGIN PASSWORD 'catalog';"
psql postgres -c "CREATE DATABASE catalog OWNER catalog;"
psql postgresql://catalog:catalog@localhost:5432/catalog -f migrations/001_create_products.sql
```

**Or with Docker**

```bash
docker compose up -d
```

Then:

```bash
npm run dev
```

App listens on `http://localhost:3000`.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/products` | Create product |
| GET | `/api/v1/products/:id` | Get by id |
| PATCH | `/api/v1/products/:id` | Update |
| DELETE | `/api/v1/products/:id` | Delete |
| GET | `/api/v1/products` | List / filter |
| GET | `/health` | Health check |

**List query params:** `category`, `minPrice`, `maxPrice`, `limit` (default 20, max 100), `cursor`

Example:

```bash
curl "http://localhost:3000/api/v1/products?category=shoes&minPrice=20&maxPrice=150&limit=20"
```

Filter prices are in dollars; the DB stores cents.

## Scripts

- `npm run dev` — start with hot reload
- `npm run build` — compile to `dist/`
- `npm test` — run tests
