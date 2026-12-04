CREATE TABLE IF NOT EXISTS support_users (
  user_chat_id TEXT PRIMARY KEY NOT NULL,
  roll_number TEXT NOT NULL,
  first_name TEXT NOT NULL DEFAULT '',
  last_name TEXT NOT NULL DEFAULT '',
  username TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS support_tickets (
  ticket_code TEXT PRIMARY KEY NOT NULL,
  user_chat_id TEXT NOT NULL,
  telegram_user_id TEXT NOT NULL,
  user_name TEXT NOT NULL DEFAULT '',
  username TEXT NOT NULL DEFAULT '',
  roll_number TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  replied_at TEXT,
  closed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status_created
  ON support_tickets(status, created_at);
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_created
  ON support_tickets(user_chat_id, created_at);

CREATE TABLE IF NOT EXISTS support_replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_code TEXT NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('admin', 'user')),
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(ticket_code) REFERENCES support_tickets(ticket_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_support_replies_ticket_created
  ON support_replies(ticket_code, created_at);
