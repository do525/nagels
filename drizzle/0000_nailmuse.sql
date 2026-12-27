CREATE TABLE salons (
  id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE colors (
  id INTEGER PRIMARY KEY,
  salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  hex TEXT NOT NULL,
  ref TEXT NOT NULL DEFAULT '',
  UNIQUE(salon, name, ref)
);
--> statement-breakpoint
CREATE INDEX colors_by_salon ON colors(salon, id DESC);
