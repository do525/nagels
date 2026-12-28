CREATE TABLE app_users (
  id TEXT PRIMARY KEY NOT NULL,
  username TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  recovery_hash TEXT NOT NULL,
  created INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE app_sessions (
  token TEXT PRIMARY KEY NOT NULL,
  member TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX app_sessions_member ON app_sessions(member);
--> statement-breakpoint
CREATE INDEX app_sessions_expiry ON app_sessions(expires);
--> statement-breakpoint
CREATE TABLE app_limits (
  scope TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX app_limits_expiry ON app_limits(expires);
