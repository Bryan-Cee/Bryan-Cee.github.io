-- seed.sql: sample data for "Finding Slow Queries with EXPLAIN ANALYZE"
--
-- Same tables as the in-browser playground, at real-server size:
-- 2,000,000 orders and 50,000 customers. Takes about 10–30 seconds.
--
-- Run it against a throwaway local Postgres with Docker:
--
--   docker run --name pg-explain -e POSTGRES_PASSWORD=postgres -d postgres
--   docker exec -i pg-explain psql -U postgres < seed.sql
--   docker exec -it pg-explain psql -U postgres
--
-- Or paste it into the SQL editor of a free Neon or Supabase project.
--
-- On a real server you will see a few extra things the browser playground
-- doesn't show, like "Parallel Seq Scan" and "Gather" steps. Same lessons.

DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
  id    int PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL
);

CREATE TABLE orders (
  id          bigserial PRIMARY KEY,
  customer_id int NOT NULL,
  status      text NOT NULL,
  total       numeric(10,2) NOT NULL,
  created_at  timestamptz NOT NULL
);

-- Example 2 depends on statistics going stale after an import.
-- A real server's autovacuum can refresh them in the background within
-- a minute or so, which would hide the problem. Turn it off for this
-- demo table only. Never do this on a real production table.
ALTER TABLE orders SET (autovacuum_enabled = false);

SELECT setseed(0.42);

INSERT INTO customers
SELECT g, 'Customer ' || g, 'customer' || g || '@example.com'
FROM generate_series(1, 50000) g;

INSERT INTO orders (customer_id, status, total, created_at)
SELECT floor(random() * 50000)::int + 1,
       CASE WHEN random() < 0.9 THEN 'delivered' ELSE 'shipped' END,
       round((random() * 20000)::numeric, 2),
       timestamptz '2026-12-01' - random() * interval '3 years'
FROM generate_series(1, 2000000);

ANALYZE;

-- Ready. Follow the article from Example 1.
