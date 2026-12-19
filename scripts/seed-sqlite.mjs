#!/usr/bin/env node

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

const dbPath = process.env.SQLITE_DB_PATH
  ? path.resolve(rootDir, process.env.SQLITE_DB_PATH)
  : path.join(rootDir, "data", "topon.db");

const seedDataPath = path.join(rootDir, "scripts", "seed-data.json");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function isPasswordHashed(value) {
  return Boolean(value && value.startsWith("scrypt$") && value.split("$").length === 3);
}

console.log("\n==========================================");
console.log("  Top On Group - SQLite Database Seeder   ");
console.log("==========================================\n");

if (!fs.existsSync(seedDataPath)) {
  console.error(`Error: Seed data file not found at ${seedDataPath}`);
  process.exit(1);
}

const seedData = JSON.parse(fs.readFileSync(seedDataPath, "utf-8"));
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Initialize schema (matches lib/server/db.ts)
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

const now = new Date().toISOString();
const actor = "cli-seeder@toponbd.com";
let totalSlides = 0;

const tx = db.transaction(() => {
  // 1. Hero businesses
  const heroes = seedData.heroBusinesses || [];
  db.prepare("DELETE FROM hero_businesses").run();
  const insertHero = db.prepare(`
    INSERT INTO hero_businesses (
      id, number, name, name_short, category, tagline, full_tagline,
      href, image, icon_name, logo, sort_order, status, is_deleted, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  heroes.forEach((p, idx) => {
    insertHero.run(
      String(p.id || `panel_${idx}`),
      String(p.number || String(idx + 1).padStart(2, "0")),
      String(p.name || ""),
      String(p.name_short || ""),
      String(p.category || ""),
      String(p.tagline || ""),
      String(p.fullTagline || ""),
      String(p.href || "/"),
      String(p.image || ""),
      String(p.iconName || "Building2"),
      String(p.logo || ""),
      typeof p.order === "number" ? p.order : idx,
      p.status === "draft" ? "draft" : "published",
      p.isDeleted ? 1 : 0,
      now,
      actor
    );
  });

  // 2. Division sliders
  const sliders = seedData.divisionSliders || {};
  db.prepare("DELETE FROM division_slides").run();
  const insertSlide = db.prepare(`
    INSERT INTO division_slides (
      id, division_key, image, category, headline, sort_order, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const [key, list] of Object.entries(sliders)) {
    if (!Array.isArray(list)) continue;
    list.forEach((s, idx) => {
      insertSlide.run(
        String(s.id || `${key}_${idx + 1}`),
        key,
        String(s.image || ""),
        String(s.category || ""),
        String(s.headline || ""),
        idx,
        now,
        actor
      );
      totalSlides += 1;
    });
  }

  // 3. Company profiles
  const profiles = seedData.companyProfiles || [];
  db.prepare("DELETE FROM company_profiles").run();
  const insertProfile = db.prepare(`
    INSERT INTO company_profiles (
      id, name, badge, pdf_url, filename, icon_name, size, sort_order,
      status, is_deleted, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  profiles.forEach((p, idx) => {
    insertProfile.run(
      String(p.id || `prof_${idx}`),
      String(p.name || ""),
      String(p.badge || ""),
      String(p.pdfUrl || ""),
      String(p.filename || ""),
      String(p.iconName || "FileText"),
      String(p.size || ""),
      typeof p.order === "number" ? p.order : idx,
      p.status === "draft" ? "draft" : "published",
      p.isDeleted ? 1 : 0,
      now,
      actor
    );
  });

  // 4. Partners
  const partners = seedData.partners || [];
  db.prepare("DELETE FROM partners").run();
  const insertPartner = db.prepare(`
    INSERT INTO partners (
      id, name, image, sort_order, status, is_deleted, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  partners.forEach((p, idx) => {
    insertPartner.run(
      String(p.id || `partner_${idx}`),
      String(p.name || ""),
      String(p.image || ""),
      typeof p.order === "number" ? p.order : idx,
      p.status === "draft" ? "draft" : "published",
      p.isDeleted ? 1 : 0,
      now,
      actor
    );
  });

  // 5. Articles
  const articles = seedData.articles || [];
  db.prepare("DELETE FROM articles").run();
  const insertArticle = db.prepare(`
    INSERT INTO articles (
      id, slug, title, excerpt, content, cover_image, author, category,
      tags, read_time, published_at, status, is_featured, sort_order,
      views, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  articles.forEach((a, idx) => {
    insertArticle.run(
      String(a.id || `art_${idx}`),
      String(a.slug || `article-${idx}`),
      String(a.title || ""),
      String(a.excerpt || ""),
      String(a.content || ""),
      String(a.coverImage || ""),
      String(a.author || ""),
      String(a.category || ""),
      JSON.stringify(Array.isArray(a.tags) ? a.tags : []),
      String(a.readTime || "5 min read"),
      String(a.publishedAt || now.slice(0, 10)),
      a.status === "draft" || a.status === "archived" ? a.status : "published",
      a.isFeatured ? 1 : 0,
      typeof a.order === "number" ? a.order : idx,
      typeof a.views === "number" ? a.views : 0,
      now,
      actor
    );
  });

  // 6. Gallery
  const gallery = seedData.gallery || [];
  db.prepare("DELETE FROM gallery_items").run();
  const insertGallery = db.prepare(`
    INSERT INTO gallery_items (
      id, slug, title, description, caption, date, category,
      cover_image, image_url, images, sort_order, status, is_featured,
      updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  gallery.forEach((g, idx) => {
    const imgs = Array.isArray(g.images) ? g.images.filter(Boolean) : [];
    const cover = String(g.coverImage || g.imageUrl || imgs[0] || "");
    const desc = String(g.description || g.caption || "");
    insertGallery.run(
      String(g.id || `gal_${idx}`),
      String(g.slug || `gallery-${idx}`),
      String(g.title || "Untitled"),
      desc,
      desc,
      String(g.date || ""),
      String(g.category || ""),
      cover,
      cover,
      JSON.stringify(imgs),
      typeof g.order === "number" ? g.order : idx,
      g.status === "draft" ? "draft" : "published",
      g.isFeatured ? 1 : 0,
      now,
      actor
    );
  });

  // 7. General Info
  const g = seedData.generalInfo || {};
  db.prepare(`
    INSERT INTO general_info (
      id, company_name, tagline, description, dhaka_phone, ctg_phone,
      email, head_office_address, chattogram_office_address, operating_hours,
      facebook_url, linkedin_url, whatsapp_number, status, is_deleted, updated_at, updated_by
    ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      company_name = excluded.company_name,
      tagline = excluded.tagline,
      description = excluded.description,
      dhaka_phone = excluded.dhaka_phone,
      ctg_phone = excluded.ctg_phone,
      email = excluded.email,
      head_office_address = excluded.head_office_address,
      chattogram_office_address = excluded.chattogram_office_address,
      operating_hours = excluded.operating_hours,
      facebook_url = excluded.facebook_url,
      linkedin_url = excluded.linkedin_url,
      whatsapp_number = excluded.whatsapp_number,
      status = excluded.status,
      is_deleted = excluded.is_deleted,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by
  `).run(
    String(g.companyName || "Top On Group"),
    String(g.tagline || ""),
    String(g.description || ""),
    String(g.dhakaPhone || ""),
    String(g.ctgPhone || ""),
    String(g.email || ""),
    String(g.headOfficeAddress || ""),
    String(g.chattogramOfficeAddress || ""),
    String(g.operatingHours || ""),
    String(g.facebookUrl || ""),
    String(g.linkedinUrl || ""),
    String(g.whatsappNumber || ""),
    g.status === "draft" ? "draft" : "published",
    g.isDeleted ? 1 : 0,
    now,
    actor
  );

  // 8. Admin Users
  const adminUsers = seedData.adminUsers || [];
  const upsertAdmin = db.prepare(`
    INSERT INTO admin_users (
      id, name, email, role, status, password_hash, created_at, last_login, updated_at, is_deleted
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      email = excluded.email,
      role = excluded.role,
      status = excluded.status,
      password_hash = COALESCE(excluded.password_hash, admin_users.password_hash),
      updated_at = excluded.updated_at,
      is_deleted = excluded.is_deleted
  `);
  for (const u of adminUsers) {
    let hash = null;
    if (u.passwordHash && isPasswordHashed(u.passwordHash)) {
      hash = u.passwordHash;
    } else if (u.password) {
      hash = hashPassword(String(u.password));
    }
    upsertAdmin.run(
      String(u.id),
      String(u.name || ""),
      String(u.email || "").trim().toLowerCase(),
      u.role === "Super Admin" ? "Super Admin" : "Editor",
      u.status === "Pending" || u.status === "Suspended" ? u.status : "Active",
      hash,
      String(u.createdAt || now.slice(0, 10)),
      String(u.lastLogin || "Never"),
      String(u.updatedAt || now),
      u.isDeleted ? 1 : 0
    );
  }

  // 9. Record initial migration log entry
  db.prepare(`
    INSERT INTO audit_logs (
      timestamp, user_id, user_email, user_name, user_role,
      action, entity_type, entity_id, location, ip_address, geo_location, user_agent,
      summary, details
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    now,
    null,
    actor,
    "CLI Seeder",
    "System",
    "SEED",
    "system",
    "sqlite",
    "cli://scripts/seed-sqlite.mjs",
    "127.0.0.1",
    "Localhost",
    "Node.js CLI",
    `Populated SQLite DB from Firebase export (${heroes.length} panels, ${totalSlides} slides, ${profiles.length} profiles, ${partners.length} partners, ${articles.length} articles, ${gallery.length} gallery albums, ${adminUsers.length} admins).`,
    JSON.stringify({
      dbPath,
      heroBusinesses: heroes.length,
      divisionSlides: totalSlides,
      companyProfiles: profiles.length,
      partners: partners.length,
      articles: articles.length,
      gallery: gallery.length,
      adminUsers: adminUsers.length,
    })
  );
});

tx();
db.close();

console.log(`Database: ${dbPath}`);
console.log(`  - hero_businesses:  ${(seedData.heroBusinesses || []).length}`);
console.log(`  - division_slides:  ${totalSlides}`);
console.log(`  - company_profiles: ${(seedData.companyProfiles || []).length}`);
console.log(`  - partners:         ${(seedData.partners || []).length}`);
console.log(`  - articles:         ${(seedData.articles || []).length}`);
console.log(`  - gallery_items:    ${(seedData.gallery || []).length}`);
console.log(`  - general_info:     1`);
console.log(`  - admin_users:      ${(seedData.adminUsers || []).length}`);
console.log("\nSQLite seeding complete!\n");
