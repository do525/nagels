CREATE TABLE IF NOT EXISTS collection_controls (
  kind TEXT NOT NULL,
  item TEXT NOT NULL,
  config TEXT NOT NULL,
  PRIMARY KEY (kind,item)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS collection_nails (
  number INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  nail TEXT NOT NULL,
  occasion TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
