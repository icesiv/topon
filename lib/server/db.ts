import fs from "fs";
import path from "path";
import Database from "better-sqlite3";

export const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "topon.db");

export function getDbPath(): string {
  const custom = process.env.SQLITE_DB_PATH;
  if (custom) {
    return path.resolve(/*turbopackIgnore: true*/ process.cwd(), custom);
  }
  return DEFAULT_DB_PATH;
}

export function initSchema(db: Database.Database): void {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  db.exec(`
    CREATE TABLE IF NOT EXISTS hero_businesses (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL DEFAULT '',
      name TEXT NOT NULL,
      name_short TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      tagline TEXT NOT NULL DEFAULT '',
      full_tagline TEXT NOT NULL DEFAULT '',
      href TEXT NOT NULL DEFAULT '/',
      image TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'Building2',
      logo TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS division_slides (
      id TEXT PRIMARY KEY,
      division_key TEXT NOT NULL,
      image TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT '',
      headline TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );
    CREATE INDEX IF NOT EXISTS idx_division_slides_key ON division_slides(division_key, sort_order);

    CREATE TABLE IF NOT EXISTS company_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      badge TEXT NOT NULL DEFAULT '',
      pdf_url TEXT NOT NULL DEFAULT '',
      filename TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'FileText',
      size TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS partners (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      tags TEXT NOT NULL DEFAULT '[]',
      read_time TEXT NOT NULL DEFAULT '5 min read',
      published_at TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );
    CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status, sort_order);

    CREATE TABLE IF NOT EXISTS gallery_items (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      date TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      images TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_featured INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );
    CREATE INDEX IF NOT EXISTS idx_gallery_status ON gallery_items(status, sort_order);

    CREATE TABLE IF NOT EXISTS general_info (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      company_name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      dhaka_phone TEXT NOT NULL DEFAULT '',
      ctg_phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      head_office_address TEXT NOT NULL DEFAULT '',
      chattogram_office_address TEXT NOT NULL DEFAULT '',
      operating_hours TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL DEFAULT 'Editor',
      status TEXT NOT NULL DEFAULT 'Active',
      password_hash TEXT,
      created_at TEXT NOT NULL,
      last_login TEXT NOT NULL DEFAULT 'Never',
      updated_at TEXT NOT NULL,
      is_deleted INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      ip_address TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at);

    CREATE TABLE IF NOT EXISTS media_registry (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      download_url TEXT NOT NULL,
      folder TEXT NOT NULL DEFAULT 'media',
      mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
      size_bytes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL DEFAULT 'admin'
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      user_id TEXT,
      user_email TEXT NOT NULL,
      user_name TEXT NOT NULL DEFAULT '',
      user_role TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      location TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT '',
      geo_location TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL,
      details TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_email);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity_type);
  `);
}

declare global {
  // eslint-disable-next-line no-var
  var __toponSqliteDb: Database.Database | undefined;
}

export function getDb(): Database.Database {
  if (globalThis.__toponSqliteDb && globalThis.__toponSqliteDb.open) {
    return globalThis.__toponSqliteDb;
  }

  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  initSchema(db);
  globalThis.__toponSqliteDb = db;
  return db;
}
