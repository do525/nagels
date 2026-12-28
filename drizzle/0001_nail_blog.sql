CREATE TABLE blog_posts (
  sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  writer TEXT NOT NULL,
  nickname TEXT NOT NULL,
  caption TEXT NOT NULL,
  manicure TEXT,
  photo INTEGER NOT NULL,
  created INTEGER NOT NULL,
  visible INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX blog_newest ON blog_posts(visible, sequence DESC);
--> statement-breakpoint
CREATE INDEX blog_author ON blog_posts(writer, created DESC);
--> statement-breakpoint
CREATE INDEX blog_time ON blog_posts(created);
--> statement-breakpoint
CREATE TABLE blog_reports (
  post TEXT NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  reporter TEXT NOT NULL,
  PRIMARY KEY(post, reporter)
);
