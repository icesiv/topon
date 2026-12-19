import fs from "fs";
import path from "path";
import { getDb } from "./db";
import { hashPassword, isPasswordHashed } from "./password";
import { writeAuditLog } from "./repositories";
import type { RequestContextMeta, ServerSessionUser } from "./auth";

export interface SeedResult {
  success: boolean;
  message: string;
  details?: {
    heroBusinesses: number;
    divisionSliders: number;
    companyProfiles: number;
    partners: number;
    generalInfo: boolean;
    adminUsers: number;
    articles: number;
    gallery: number;
  };
  error?: string;
}

export function seedSqliteDatabase(options?: {
  user?: Partial<ServerSessionUser> | null;
  userEmail?: string;
  meta?: Partial<RequestContextMeta>;
  preserveExistingAdmins?: boolean;
}): SeedResult {
  const seedFile = path.join(process.cwd(), "scripts", "seed-data.json");
  if (!fs.existsSync(seedFile)) {
    return {
      success: false,
      message: "Seed file scripts/seed-data.json not found.",
      error: "Missing scripts/seed-data.json",
    };
  }

  const raw = fs.readFileSync(seedFile, "utf-8");
  const data = JSON.parse(raw);
  const db = getDb();
  const now = new Date().toISOString();
  const actor = options?.user?.email || options?.userEmail || "system-seeder";

  try {
    let totalSlides = 0;

    const tx = db.transaction(() => {
      // 1. Hero businesses
      const heroList = Array.isArray(data.heroBusinesses) ? data.heroBusinesses : [];
      db.prepare("DELETE FROM hero_businesses").run();
      const insertHero = db.prepare(
        `INSERT INTO hero_businesses (
          id, number, name, name_short, category, tagline, full_tagline,
          href, image, icon_name, logo, sort_order, status, is_deleted, updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      heroList.forEach((p: any, idx: number) => {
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
      const slidersMap = data.divisionSliders && typeof data.divisionSliders === "object" ? data.divisionSliders : {};
      db.prepare("DELETE FROM division_slides").run();
      const insertSlide = db.prepare(
        `INSERT INTO division_slides (
          id, division_key, image, category, headline, sort_order, updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const [key, list] of Object.entries(slidersMap)) {
        if (!Array.isArray(list)) continue;
        list.forEach((s: any, idx: number) => {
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
      const profiles = Array.isArray(data.companyProfiles) ? data.companyProfiles : [];
      db.prepare("DELETE FROM company_profiles").run();
      const insertProfile = db.prepare(
        `INSERT INTO company_profiles (
          id, name, badge, pdf_url, filename, icon_name, size, sort_order,
          status, is_deleted, updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      profiles.forEach((p: any, idx: number) => {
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
      const partners = Array.isArray(data.partners) ? data.partners : [];
      db.prepare("DELETE FROM partners").run();
      const insertPartner = db.prepare(
        `INSERT INTO partners (
          id, name, image, sort_order, status, is_deleted, updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      partners.forEach((p: any, idx: number) => {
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
      const articles = Array.isArray(data.articles) ? data.articles : [];
      db.prepare("DELETE FROM articles").run();
      const insertArticle = db.prepare(
        `INSERT INTO articles (
          id, slug, title, excerpt, content, cover_image, author, category,
          tags, read_time, published_at, status, is_featured, sort_order,
          views, updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      articles.forEach((a: any, idx: number) => {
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
      const gallery = Array.isArray(data.gallery) ? data.gallery : [];
      db.prepare("DELETE FROM gallery_items").run();
      const insertGallery = db.prepare(
        `INSERT INTO gallery_items (
          id, slug, title, description, caption, date, category,
          cover_image, image_url, images, sort_order, status, is_featured,
          updated_at, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      gallery.forEach((g: any, idx: number) => {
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
      const g = data.generalInfo || {};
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

      // 8. Admin Users (preserve existing hashed passwords when requested)
      const adminUsers = Array.isArray(data.adminUsers) ? data.adminUsers : [];
      const upsertAdmin = options?.preserveExistingAdmins
        ? db.prepare(
            `INSERT INTO admin_users (
              id, name, email, role, status, password_hash, created_at, last_login, updated_at, is_deleted
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO NOTHING`
          )
        : db.prepare(
            `INSERT INTO admin_users (
              id, name, email, role, status, password_hash, created_at, last_login, updated_at, is_deleted
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              name = excluded.name,
              email = excluded.email,
              role = excluded.role,
              status = excluded.status,
              password_hash = COALESCE(admin_users.password_hash, excluded.password_hash),
              updated_at = excluded.updated_at,
              is_deleted = excluded.is_deleted`
          );

      for (const u of adminUsers) {
        let hash: string | null = null;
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
    });

    tx();

    const details = {
      heroBusinesses: Array.isArray(data.heroBusinesses) ? data.heroBusinesses.length : 0,
      divisionSliders: totalSlides,
      companyProfiles: Array.isArray(data.companyProfiles) ? data.companyProfiles.length : 0,
      partners: Array.isArray(data.partners) ? data.partners.length : 0,
      generalInfo: true,
      adminUsers: Array.isArray(data.adminUsers) ? data.adminUsers.length : 0,
      articles: Array.isArray(data.articles) ? data.articles.length : 0,
      gallery: Array.isArray(data.gallery) ? data.gallery.length : 0,
    };

    writeAuditLog({
      user: options?.user,
      userEmail: actor,
      action: "SEED",
      entityType: "system",
      entityId: "sqlite",
      summary: `Seeded SQLite database (${details.heroBusinesses} panels, ${details.divisionSliders} slides, ${details.companyProfiles} profiles, ${details.partners} partners, ${details.articles} articles, ${details.gallery} gallery albums, ${details.adminUsers} admins).`,
      details,
      meta: options?.meta,
    });

    return {
      success: true,
      message: "Successfully seeded all migrated data into SQLite database!",
      details,
    };
  } catch (err: any) {
    console.error("SQLite seed error:", err);
    return {
      success: false,
      message: `Failed to seed SQLite database: ${err?.message || "Unknown error"}`,
      error: err?.message,
    };
  }
}
