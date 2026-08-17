CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_price_created
  ON products (category, price_cents, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_products_price_created
  ON products (price_cents, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_products_created
  ON products (created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_products_category_created
  ON products (category, created_at DESC, id DESC);
