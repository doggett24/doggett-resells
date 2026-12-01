CREATE TABLE IF NOT EXISTS products (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL, category TEXT NOT NULL DEFAULT 'Other',
 image_url TEXT DEFAULT '', description TEXT DEFAULT '', stock INTEGER NOT NULL DEFAULT 0,
 active INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, customer_email TEXT, status TEXT NOT NULL DEFAULT 'pending',
 total REAL NOT NULL, items_json TEXT NOT NULL, stripe_session_id TEXT,
 created_at INTEGER NOT NULL
);
