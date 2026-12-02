CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('client','advertiser','admin')),
  plan VARCHAR(20) NOT NULL DEFAULT 'reader' CHECK (plan IN ('reader','premium','business')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS plan_purchases (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(20) NOT NULL CHECK (plan IN ('premium','business')),
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  stripe_session_id TEXT NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS plan_purchases_user_idx ON plan_purchases(user_id,created_at DESC);
CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS news (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(250) NOT NULL,
  slug VARCHAR(280) NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT NOT NULL,
  source_name VARCHAR(160),
  source_url TEXT,
  image_credit VARCHAR(200),
  image_credit_url TEXT,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  location_name VARCHAR(160) NOT NULL,
  latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  author_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE news ADD COLUMN IF NOT EXISTS source_name VARCHAR(160);
ALTER TABLE news ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE news ADD COLUMN IF NOT EXISTS image_credit VARCHAR(200);
ALTER TABLE news ADD COLUMN IF NOT EXISTS image_credit_url TEXT;
CREATE INDEX IF NOT EXISTS news_category_idx ON news(category_id);
CREATE INDEX IF NOT EXISTS news_status_idx ON news(status,created_at DESC);
CREATE INDEX IF NOT EXISTS news_keywords_idx ON news USING GIN(keywords);
CREATE TABLE IF NOT EXISTS ad_packages (
  id BIGSERIAL PRIMARY KEY,
  kind VARCHAR(30) NOT NULL UNIQUE CHECK (kind IN ('business_listing','product_ad','sponsored_article')),
  name VARCHAR(100) NOT NULL,
  price_cents INTEGER NOT NULL CHECK(price_cents >= 0)
);
CREATE TABLE IF NOT EXISTS advertisements (
  id BIGSERIAL PRIMARY KEY,
  advertiser_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  package_id BIGINT NOT NULL REFERENCES ad_packages(id),
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  status VARCHAR(30) NOT NULL DEFAULT 'awaiting_payment' CHECK(status IN ('awaiting_payment','pending_review','approved','rejected')),
  payment_provider VARCHAR(30),
  payment_reference TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO categories(name,slug) VALUES
('Internacional','internacional'),('Economía','economia'),('Ciencia y Clima','ciencia-clima'),('Ciudades','ciudades'),('Cultura','cultura'),('Deportes','deportes')
ON CONFLICT DO NOTHING;
INSERT INTO ad_packages(kind,name,price_cents) VALUES
('business_listing','Ficha de negocio',4500),('product_ad','Anuncio de producto',12000),('sponsored_article','Publirreportaje',28000)
ON CONFLICT DO NOTHING;
