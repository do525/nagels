CREATE TABLE salon_pages (
  salon INTEGER PRIMARY KEY REFERENCES salons(id) ON DELETE CASCADE,
  accent TEXT NOT NULL, about TEXT NOT NULL, address TEXT NOT NULL, phone TEXT NOT NULL,
  logo TEXT, published INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE services (
  id INTEGER PRIMARY KEY AUTOINCREMENT, salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL, duration INTEGER NOT NULL, price INTEGER NOT NULL, description TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX service_list ON services(salon);
--> statement-breakpoint
CREATE TABLE stylists (
  id INTEGER PRIMARY KEY AUTOINCREMENT, salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL, role TEXT NOT NULL, weekdays TEXT NOT NULL, opening INTEGER NOT NULL, closing INTEGER NOT NULL,
  enabled INTEGER NOT NULL, member TEXT REFERENCES app_users(id) ON DELETE SET NULL, UNIQUE(salon,member)
);
--> statement-breakpoint
CREATE INDEX stylist_account ON stylists(member);
--> statement-breakpoint
CREATE TABLE client_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT, salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  customer TEXT, name TEXT NOT NULL, contact TEXT NOT NULL, preferences TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '', points INTEGER NOT NULL DEFAULT 0, UNIQUE(salon,customer)
);
--> statement-breakpoint
CREATE TABLE stock (
  id INTEGER PRIMARY KEY AUTOINCREMENT, salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name TEXT NOT NULL, ref TEXT NOT NULL, quantity INTEGER NOT NULL, minimum INTEGER NOT NULL, unit TEXT NOT NULL, hex TEXT
);
--> statement-breakpoint
CREATE INDEX stock_list ON stock(salon);
--> statement-breakpoint
CREATE TABLE salon_visits (
  id TEXT PRIMARY KEY NOT NULL, salon INTEGER NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  customer TEXT NOT NULL, name TEXT NOT NULL, contact TEXT NOT NULL, staff INTEGER REFERENCES stylists(id) ON DELETE SET NULL,
  stylist TEXT NOT NULL, treatment TEXT NOT NULL, duration INTEGER NOT NULL, price INTEGER NOT NULL,
  starts INTEGER NOT NULL, ends INTEGER NOT NULL, created INTEGER NOT NULL, status TEXT NOT NULL,
  design TEXT, message TEXT NOT NULL, reminded INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX salon_diary ON salon_visits(salon,starts);
--> statement-breakpoint
CREATE INDEX member_diary ON salon_visits(customer,starts);
--> statement-breakpoint
CREATE INDEX time_windows ON salon_visits(staff,status,starts,ends);
--> statement-breakpoint
CREATE INDEX next_reminder ON salon_visits(status,reminded,starts);
--> statement-breakpoint
CREATE TABLE reminder_devices (
  endpoint TEXT PRIMARY KEY NOT NULL, customer TEXT NOT NULL, added INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX reminder_owner ON reminder_devices(customer);
--> statement-breakpoint
CREATE TABLE reminder_settings (id INTEGER PRIMARY KEY, signing TEXT NOT NULL, public_key TEXT NOT NULL, checked INTEGER NOT NULL);
