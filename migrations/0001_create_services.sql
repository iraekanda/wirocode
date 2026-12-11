CREATE TABLE services (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  icon TEXT NOT NULL,
  starting_price INTEGER,
  display_order INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  meta_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (starting_price IS NULL OR starting_price > 0)
);

CREATE INDEX services_active_order_idx
  ON services (active, display_order, name);
