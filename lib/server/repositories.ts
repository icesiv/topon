import { getDb } from "./db";
import { hashPassword, isPasswordHashed } from "./password";
import type { RequestContextMeta, ServerSessionUser } from "./auth";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "UPLOAD"
  | "LOGIN"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "PASSWORD_CHANGE"
  | "PROFILE_UPDATE"
  | "SEED"
  | "PURGE";

export interface AuditLogInput {
  user?: Partial<ServerSessionUser> | null;
  userEmail?: string;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  summary: string;
  details?: Record<string, any> | null;
  meta?: Partial<RequestContextMeta>;
}

export interface AuditLogEntry {
  id: number;
  timestamp: string;
  userId: string | null;
  userEmail: string;
  userName: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  location: string;
  ipAddress: string;
  geoLocation: string;
  userAgent: string;
  summary: string;
  details: Record<string, any> | null;
}

const SENSITIVE_KEYS = new Set(["password", "passwordHash", "password_hash", "token", "secret"]);

export function sanitizeForLog(value: any): any {
  if (Array.isArray(value)) {
    return value.map(sanitizeForLog);
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = sanitizeForLog(v);
      }
    }
    return out;
  }
  return value;
}

export function writeAuditLog(input: AuditLogInput): void {
  try {
    const db = getDb();
    const now = new Date().toISOString();
    const userEmail = input.user?.email || input.userEmail || "unknown";
    const detailsJson = input.details ? JSON.stringify(sanitizeForLog(input.details)) : null;

    db.prepare(
      `INSERT INTO audit_logs (
        timestamp, user_id, user_email, user_name, user_role,
        action, entity_type, entity_id,
        location, ip_address, geo_location, user_agent,
        summary, details
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      now,
      input.user?.uid || null,
      userEmail,
      input.user?.displayName || "",
      input.user?.role || "",
      input.action,
      input.entityType,
      input.entityId || null,
      input.meta?.location || "/admin",
      input.meta?.ipAddress || "",
      input.meta?.geoLocation || "",
      input.meta?.userAgent || "",
      input.summary,
      detailsJson
    );
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

export function queryAuditLogs(options: {
  search?: string;
  action?: string;
  entityType?: string;
  limit?: number;
  offset?: number;
}) {
  const db = getDb();
  const conditions: string[] = [];
  const params: any[] = [];

  if (options.action && options.action !== "ALL") {
    conditions.push("action = ?");
    params.push(options.action);
  }
  if (options.entityType && options.entityType !== "ALL") {
    conditions.push("entity_type = ?");
    params.push(options.entityType);
  }
  if (options.search && options.search.trim()) {
    const like = `%${options.search.trim()}%`;
    conditions.push(
      "(user_email LIKE ? OR user_name LIKE ? OR action LIKE ? OR entity_type LIKE ? OR summary LIKE ? OR location LIKE ? OR ip_address LIKE ? OR geo_location LIKE ?)"
    );
    params.push(like, like, like, like, like, like, like, like);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const limit = Math.min(Math.max(options.limit || 50, 1), 500);
  const offset = Math.max(options.offset || 0, 0);

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM audit_logs ${whereClause}`)
    .get(...params) as { count: number };

  const rows = db
    .prepare(
      `SELECT * FROM audit_logs ${whereClause}
       ORDER BY timestamp DESC, id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset) as any[];

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const stats = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN timestamp LIKE ? THEN 1 ELSE 0 END) AS todayCount,
         COUNT(DISTINCT user_email) AS uniqueUsers,
         SUM(CASE WHEN action = 'LOGIN_FAILED' THEN 1 ELSE 0 END) AS failedLogins
       FROM audit_logs`
    )
    .get(`${todayPrefix}%`) as {
    total: number;
    todayCount: number;
    uniqueUsers: number;
    failedLogins: number;
  };

  const logs: AuditLogEntry[] = rows.map((r) => ({
    id: r.id,
    timestamp: r.timestamp,
    userId: r.user_id,
    userEmail: r.user_email,
    userName: r.user_name,
    userRole: r.user_role,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    location: r.location,
    ipAddress: r.ip_address,
    geoLocation: r.geo_location,
    userAgent: r.user_agent,
    summary: r.summary,
    details: r.details ? safeJsonParse(r.details, null) : null,
  }));

  return {
    logs,
    total: totalRow.count,
    stats: {
      total: stats.total || 0,
      todayCount: stats.todayCount || 0,
      uniqueUsers: stats.uniqueUsers || 0,
      failedLogins: stats.failedLogins || 0,
    },
  };
}

function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// ============================================================
// 1. HERO BUSINESSES
// ============================================================
export function getHeroBusinessesFromDb(includeDeleted = false) {
  const db = getDb();
  const sql = includeDeleted
    ? "SELECT * FROM hero_businesses ORDER BY sort_order ASC"
    : "SELECT * FROM hero_businesses WHERE is_deleted = 0 ORDER BY sort_order ASC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    number: r.number,
    name: r.name,
    name_short: r.name_short,
    category: r.category,
    tagline: r.tagline,
    fullTagline: r.full_tagline,
    href: r.href,
    image: r.image,
    iconName: r.icon_name,
    logo: r.logo,
    order: r.sort_order,
    status: r.status,
    isDeleted: Boolean(r.is_deleted),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  }));
}

export function replaceHeroBusinessesInDb(panels: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getHeroBusinessesFromDb(false);
  const tx = db.transaction((items: any[]) => {
    db.prepare("DELETE FROM hero_businesses").run();
    const stmt = db.prepare(
      `INSERT INTO hero_businesses (
        id, number, name, name_short, category, tagline, full_tagline,
        href, image, icon_name, logo, sort_order, status, is_deleted, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    items.forEach((p, idx) => {
      stmt.run(
        String(p.id || `panel_${Date.now()}_${idx}`),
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
        updatedBy
      );
    });
  });
  tx(panels);
  return {
    previousCount: prev.length,
    nextCount: panels.length,
    diff: diffNamedItems(prev, panels),
  };
}

// ============================================================
// 2. DIVISION SLIDERS
// ============================================================
export function getDivisionSlidersFromDb() {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM division_slides ORDER BY division_key ASC, sort_order ASC")
    .all() as any[];
  const result: Record<string, any[]> = {};
  for (const r of rows) {
    if (!result[r.division_key]) result[r.division_key] = [];
    result[r.division_key].push({
      id: r.id,
      image: r.image,
      category: r.category,
      headline: r.headline,
    });
  }
  return result;
}

export function replaceDivisionSlidersInDb(
  slidesByDivision: Record<string, any[]>,
  updatedBy: string
) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getDivisionSlidersFromDb();
  const tx = db.transaction((map: Record<string, any[]>) => {
    db.prepare("DELETE FROM division_slides").run();
    const stmt = db.prepare(
      `INSERT INTO division_slides (
        id, division_key, image, category, headline, sort_order, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const [divisionKey, list] of Object.entries(map)) {
      if (!Array.isArray(list)) continue;
      list.forEach((s, idx) => {
        stmt.run(
          String(s.id || `${divisionKey}_${idx + 1}`),
          divisionKey,
          String(s.image || ""),
          String(s.category || ""),
          String(s.headline || ""),
          idx,
          now,
          updatedBy
        );
      });
    }
  });
  tx(slidesByDivision);
  const countMap = (m: Record<string, any[]>) =>
    Object.fromEntries(Object.entries(m).map(([k, v]) => [k, Array.isArray(v) ? v.length : 0]));
  return {
    previousCounts: countMap(prev),
    nextCounts: countMap(slidesByDivision),
  };
}

// ============================================================
// 3. COMPANY PROFILES
// ============================================================
export function getCompanyProfilesFromDb(includeDeleted = false) {
  const db = getDb();
  const sql = includeDeleted
    ? "SELECT * FROM company_profiles ORDER BY sort_order ASC"
    : "SELECT * FROM company_profiles WHERE is_deleted = 0 ORDER BY sort_order ASC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    badge: r.badge,
    pdfUrl: r.pdf_url,
    filename: r.filename,
    iconName: r.icon_name,
    size: r.size,
    order: r.sort_order,
    status: r.status,
    isDeleted: Boolean(r.is_deleted),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  }));
}

export function replaceCompanyProfilesInDb(profiles: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getCompanyProfilesFromDb(false);
  const tx = db.transaction((items: any[]) => {
    db.prepare("DELETE FROM company_profiles").run();
    const stmt = db.prepare(
      `INSERT INTO company_profiles (
        id, name, badge, pdf_url, filename, icon_name, size, sort_order,
        status, is_deleted, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    items.forEach((p, idx) => {
      stmt.run(
        String(p.id || `prof_${Date.now()}_${idx}`),
        String(p.name || ""),
        String(p.badge || ""),
        String(p.pdfUrl || ""),
        String(p.filename || ""),
        String(p.iconName || "FileText"),
        String(p.size || ""),
        idx,
        p.status === "draft" ? "draft" : "published",
        p.isDeleted ? 1 : 0,
        now,
        updatedBy
      );
    });
  });
  tx(profiles);
  return {
    previousCount: prev.length,
    nextCount: profiles.length,
    diff: diffNamedItems(prev, profiles),
  };
}

// ============================================================
// 4. PARTNERS
// ============================================================
export function getPartnersFromDb(includeDeleted = false) {
  const db = getDb();
  const sql = includeDeleted
    ? "SELECT * FROM partners ORDER BY sort_order ASC"
    : "SELECT * FROM partners WHERE is_deleted = 0 ORDER BY sort_order ASC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    image: r.image,
    order: r.sort_order,
    status: r.status,
    isDeleted: Boolean(r.is_deleted),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  }));
}

export function replacePartnersInDb(partners: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getPartnersFromDb(false);
  const tx = db.transaction((items: any[]) => {
    db.prepare("DELETE FROM partners").run();
    const stmt = db.prepare(
      `INSERT INTO partners (
        id, name, image, sort_order, status, is_deleted, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    items.forEach((p, idx) => {
      stmt.run(
        String(p.id || `partner_${Date.now()}_${idx}`),
        String(p.name || ""),
        String(p.image || ""),
        idx,
        p.status === "draft" ? "draft" : "published",
        p.isDeleted ? 1 : 0,
        now,
        updatedBy
      );
    });
  });
  tx(partners);
  return {
    previousCount: prev.length,
    nextCount: partners.length,
    diff: diffNamedItems(prev, partners),
  };
}

// ============================================================
// 5. ARTICLES
// ============================================================
export function getArticlesFromDb(includeArchived = false) {
  const db = getDb();
  const sql = includeArchived
    ? "SELECT * FROM articles ORDER BY sort_order ASC, published_at DESC"
    : "SELECT * FROM articles WHERE status != 'archived' ORDER BY sort_order ASC, published_at DESC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    coverImage: r.cover_image,
    author: r.author,
    category: r.category,
    tags: safeJsonParse<string[]>(r.tags, []),
    readTime: r.read_time,
    publishedAt: r.published_at,
    status: r.status as "published" | "draft" | "archived",
    isFeatured: Boolean(r.is_featured),
    order: r.sort_order,
    views: r.views,
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  }));
}

export function getArticleBySlugFromDb(slug: string) {
  const db = getDb();
  const r = db
    .prepare("SELECT * FROM articles WHERE slug = ? AND status != 'archived' LIMIT 1")
    .get(slug) as any;
  if (!r) return null;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    content: r.content,
    coverImage: r.cover_image,
    author: r.author,
    category: r.category,
    tags: safeJsonParse<string[]>(r.tags, []),
    readTime: r.read_time,
    publishedAt: r.published_at,
    status: r.status as "published" | "draft" | "archived",
    isFeatured: Boolean(r.is_featured),
    order: r.sort_order,
    views: r.views,
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  };
}

export function replaceArticlesInDb(articles: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getArticlesFromDb(true);
  const tx = db.transaction((items: any[]) => {
    db.prepare("DELETE FROM articles").run();
    const stmt = db.prepare(
      `INSERT INTO articles (
        id, slug, title, excerpt, content, cover_image, author, category,
        tags, read_time, published_at, status, is_featured, sort_order,
        views, updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    items.forEach((a, idx) => {
      const id = String(a.id || `art_${Date.now()}_${idx}`);
      const slug = String(a.slug || id);
      stmt.run(
        id,
        slug,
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
        idx,
        typeof a.views === "number" ? a.views : 0,
        now,
        updatedBy
      );
    });
  });
  tx(articles);
  return {
    previousCount: prev.length,
    nextCount: articles.length,
    diff: diffNamedItems(
      prev.map((a) => ({ id: a.id, name: a.title })),
      articles.map((a) => ({ id: a.id, name: a.title }))
    ),
  };
}

// ============================================================
// 6. GALLERY
// ============================================================
export function getGalleryFromDb(publishedOnly = false) {
  const db = getDb();
  const sql = publishedOnly
    ? "SELECT * FROM gallery_items WHERE status = 'published' ORDER BY sort_order ASC"
    : "SELECT * FROM gallery_items ORDER BY sort_order ASC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    caption: r.caption || r.description,
    date: r.date,
    category: r.category,
    coverImage: r.cover_image,
    imageUrl: r.image_url || r.cover_image,
    images: safeJsonParse<string[]>(r.images, []),
    order: r.sort_order,
    status: (r.status === "draft" ? "draft" : "published") as "published" | "draft",
    isFeatured: Boolean(r.is_featured),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  }));
}

export function replaceGalleryInDb(items: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getGalleryFromDb(false);
  const tx = db.transaction((list: any[]) => {
    db.prepare("DELETE FROM gallery_items").run();
    const stmt = db.prepare(
      `INSERT INTO gallery_items (
        id, slug, title, description, caption, date, category,
        cover_image, image_url, images, sort_order, status, is_featured,
        updated_at, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    list.forEach((item, idx) => {
      const images = Array.isArray(item.images) ? item.images.filter(Boolean) : [];
      const cover = String(item.coverImage || item.imageUrl || images[0] || "");
      const desc = String(item.description || item.caption || "");
      stmt.run(
        String(item.id || `gal_${Date.now()}_${idx}`),
        String(item.slug || `gallery-${idx + 1}`),
        String(item.title || "Untitled"),
        desc,
        desc,
        String(item.date || ""),
        String(item.category || ""),
        cover,
        cover,
        JSON.stringify(images),
        idx,
        item.status === "draft" ? "draft" : "published",
        item.isFeatured ? 1 : 0,
        now,
        updatedBy
      );
    });
  });
  tx(items);
  return {
    previousCount: prev.length,
    nextCount: items.length,
    diff: diffNamedItems(
      prev.map((g) => ({ id: g.id, name: g.title })),
      items.map((g) => ({ id: g.id, name: g.title }))
    ),
  };
}

// ============================================================
// 7. GENERAL INFO
// ============================================================
export function getGeneralInfoFromDb() {
  const db = getDb();
  const r = db.prepare("SELECT * FROM general_info WHERE id = 1").get() as any;
  if (!r) return null;
  return {
    companyName: r.company_name,
    tagline: r.tagline,
    description: r.description,
    dhakaPhone: r.dhaka_phone,
    ctgPhone: r.ctg_phone,
    email: r.email,
    headOfficeAddress: r.head_office_address,
    chattogramOfficeAddress: r.chattogram_office_address,
    operatingHours: r.operating_hours,
    facebookUrl: r.facebook_url,
    linkedinUrl: r.linkedin_url,
    whatsappNumber: r.whatsapp_number,
    status: r.status,
    isDeleted: Boolean(r.is_deleted),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  };
}

export function upsertGeneralInfoInDb(info: Record<string, any>, updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();
  const prev = getGeneralInfoFromDb() || {};
  const merged = { ...prev, ...info };

  db.prepare(
    `INSERT INTO general_info (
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
      updated_by = excluded.updated_by`
  ).run(
    String(merged.companyName || "Top On Group"),
    String(merged.tagline || ""),
    String(merged.description || ""),
    String(merged.dhakaPhone || ""),
    String(merged.ctgPhone || ""),
    String(merged.email || ""),
    String(merged.headOfficeAddress || ""),
    String(merged.chattogramOfficeAddress || ""),
    String(merged.operatingHours || ""),
    String(merged.facebookUrl || ""),
    String(merged.linkedinUrl || ""),
    String(merged.whatsappNumber || ""),
    merged.status === "draft" ? "draft" : "published",
    merged.isDeleted ? 1 : 0,
    now,
    updatedBy
  );

  const changedFields: Record<string, { before: any; after: any }> = {};
  const checkKeys = [
    "companyName",
    "tagline",
    "description",
    "dhakaPhone",
    "ctgPhone",
    "email",
    "headOfficeAddress",
    "chattogramOfficeAddress",
    "operatingHours",
    "facebookUrl",
    "linkedinUrl",
    "whatsappNumber",
  ];
  for (const key of checkKeys) {
    if ((prev as any)[key] !== (merged as any)[key]) {
      changedFields[key] = { before: (prev as any)[key] ?? null, after: (merged as any)[key] ?? null };
    }
  }
  return { changedFields };
}

// ============================================================
// 8. ADMIN USERS
// ============================================================
export function getAdminUsersFromDb(includeDeleted = false) {
  const db = getDb();
  const sql = includeDeleted
    ? "SELECT * FROM admin_users ORDER BY created_at ASC"
    : "SELECT * FROM admin_users WHERE is_deleted = 0 ORDER BY created_at ASC";
  const rows = db.prepare(sql).all() as any[];
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    role: r.role as "Super Admin" | "Editor",
    status: r.status as "Active" | "Pending" | "Suspended",
    createdAt: r.created_at,
    lastLogin: r.last_login,
    updatedAt: r.updated_at,
    isDeleted: Boolean(r.is_deleted),
    hasPassword: Boolean(r.password_hash),
  }));
}

export function getAdminUserRowByEmail(email: string) {
  const db = getDb();
  return db
    .prepare("SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?) AND is_deleted = 0 LIMIT 1")
    .get(email.trim()) as any | undefined;
}

export function getAdminUserRowById(id: string) {
  const db = getDb();
  return db
    .prepare("SELECT * FROM admin_users WHERE id = ? AND is_deleted = 0 LIMIT 1")
    .get(id) as any | undefined;
}

export function replaceAdminUsersInDb(users: any[], updatedBy: string) {
  const db = getDb();
  const now = new Date().toISOString();

  // Preserve existing password hashes for users whose password wasn't explicitly changed
  const existingRows = db.prepare("SELECT * FROM admin_users").all() as any[];
  const existingById = new Map<string, any>();
  const existingByEmail = new Map<string, any>();
  for (const r of existingRows) {
    existingById.set(r.id, r);
    existingByEmail.set(String(r.email).toLowerCase(), r);
  }

  const incomingEmails = new Set(users.map((u) => String(u.email || "").trim().toLowerCase()));

  const tx = db.transaction((list: any[]) => {
    const upsert = db.prepare(
      `INSERT INTO admin_users (
        id, name, email, role, status, password_hash, created_at, last_login, updated_at, is_deleted
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        email = excluded.email,
        role = excluded.role,
        status = excluded.status,
        password_hash = excluded.password_hash,
        last_login = excluded.last_login,
        updated_at = excluded.updated_at,
        is_deleted = excluded.is_deleted`
    );

    const softDelete = db.prepare(
      "UPDATE admin_users SET is_deleted = 1, status = 'Suspended', updated_at = ? WHERE id = ?"
    );

    // Soft-delete users removed from list
    for (const r of existingRows) {
      if (!incomingEmails.has(String(r.email).toLowerCase()) && !list.some((u) => u.id === r.id)) {
        softDelete.run(now, r.id);
      }
    }

    for (const u of list) {
      const email = String(u.email || "").trim().toLowerCase();
      if (!email) continue;
      const existing = existingById.get(u.id) || existingByEmail.get(email);
      const id = String(existing?.id || u.id || `admin_${Date.now()}`);

      let passwordHash: string | null = existing?.password_hash ?? null;
      if (typeof u.password === "string" && u.password.trim().length > 0) {
        passwordHash = isPasswordHashed(u.password.trim())
          ? u.password.trim()
          : hashPassword(u.password.trim());
      } else if (typeof u.passwordHash === "string" && isPasswordHashed(u.passwordHash)) {
        passwordHash = u.passwordHash;
      }

      upsert.run(
        id,
        String(u.name || email.split("@")[0]),
        email,
        u.role === "Super Admin" ? "Super Admin" : "Editor",
        u.status === "Pending" || u.status === "Suspended" ? u.status : "Active",
        passwordHash,
        String(u.createdAt || existing?.created_at || now.slice(0, 10)),
        String(u.lastLogin || existing?.last_login || "Never"),
        now,
        u.isDeleted ? 1 : 0
      );
    }
  });

  tx(users);

  return {
    previousCount: existingRows.filter((r) => !r.is_deleted).length,
    nextCount: users.filter((u) => !u.isDeleted).length,
    diff: diffNamedItems(
      existingRows.filter((r) => !r.is_deleted).map((r) => ({ id: r.id, name: r.email })),
      users.filter((u) => !u.isDeleted).map((u) => ({ id: u.id, name: u.email }))
    ),
    updatedBy,
  };
}

export function updateAdminPasswordInDb(userId: string, newPassword: string): void {
  const db = getDb();
  const hash = hashPassword(newPassword);
  db.prepare("UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
    hash,
    new Date().toISOString(),
    userId
  );
}

export function updateAdminProfileInDb(
  userId: string,
  displayName: string,
  role?: "Super Admin" | "Editor"
): void {
  const db = getDb();
  if (role) {
    db.prepare("UPDATE admin_users SET name = ?, role = ?, updated_at = ? WHERE id = ?").run(
      displayName,
      role,
      new Date().toISOString(),
      userId
    );
  } else {
    db.prepare("UPDATE admin_users SET name = ?, updated_at = ? WHERE id = ?").run(
      displayName,
      new Date().toISOString(),
      userId
    );
  }
}

export function recordAdminLoginInDb(userId: string): void {
  const db = getDb();
  db.prepare("UPDATE admin_users SET last_login = ?, updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    new Date().toISOString(),
    userId
  );
}

// ============================================================
// 9. MEDIA REGISTRY
// ============================================================
export function recordMediaUpload(entry: {
  id: string;
  fileName: string;
  filePath: string;
  downloadUrl: string;
  folder: string;
  mimeType: string;
  sizeBytes: number;
  createdBy: string;
}) {
  const db = getDb();
  db.prepare(
    `INSERT INTO media_registry (
      id, file_name, file_path, download_url, folder, mime_type, size_bytes, created_at, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    entry.id,
    entry.fileName,
    entry.filePath,
    entry.downloadUrl,
    entry.folder,
    entry.mimeType,
    entry.sizeBytes,
    new Date().toISOString(),
    entry.createdBy
  );
}

// ============================================================
// 10. SYSTEM STATS & PURGE
// ============================================================
export function getDatabaseStats() {
  const db = getDb();
  const count = (table: string, where = "") =>
    (db.prepare(`SELECT COUNT(*) AS c FROM ${table} ${where}`).get() as { c: number }).c;
  return {
    heroBusinesses: count("hero_businesses", "WHERE is_deleted = 0"),
    divisionSlides: count("division_slides"),
    companyProfiles: count("company_profiles", "WHERE is_deleted = 0"),
    partners: count("partners", "WHERE is_deleted = 0"),
    articles: count("articles", "WHERE status != 'archived'"),
    galleryItems: count("gallery_items"),
    generalInfo: count("general_info"),
    adminUsers: count("admin_users", "WHERE is_deleted = 0"),
    mediaFiles: count("media_registry"),
    auditLogs: count("audit_logs"),
    activeSessions: count("admin_sessions", "WHERE expires_at > datetime('now')"),
  };
}

export function purgeSoftDeletedInDb(retentionDays: number) {
  const db = getDb();
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000).toISOString();
  const tables = ["hero_businesses", "company_profiles", "partners", "admin_users"];
  const details: Record<string, number> = {};
  let totalPurged = 0;

  for (const t of tables) {
    const res = db
      .prepare(`DELETE FROM ${t} WHERE is_deleted = 1 AND updated_at <= ?`)
      .run(cutoff);
    details[t] = res.changes;
    totalPurged += res.changes;
  }

  const archivedArticles = db
    .prepare("DELETE FROM articles WHERE status = 'archived' AND updated_at <= ?")
    .run(cutoff);
  details.archived_articles = archivedArticles.changes;
  totalPurged += archivedArticles.changes;

  const expiredSessions = db
    .prepare("DELETE FROM admin_sessions WHERE expires_at <= ?")
    .run(new Date().toISOString());
  details.expired_sessions = expiredSessions.changes;

  return { cutoffDate: cutoff, totalPurged, details };
}

function diffNamedItems(
  prev: Array<{ id?: string; name?: string }>,
  next: Array<{ id?: string; name?: string }>
) {
  const prevIds = new Set(prev.map((i) => String(i.id || i.name)));
  const nextIds = new Set(next.map((i) => String(i.id || i.name)));
  const added = next
    .filter((i) => !prevIds.has(String(i.id || i.name)))
    .map((i) => i.name || i.id || "unnamed");
  const removed = prev
    .filter((i) => !nextIds.has(String(i.id || i.name)))
    .map((i) => i.name || i.id || "unnamed");
  return { added, removed };
}
