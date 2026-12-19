import { NextRequest, NextResponse } from "next/server";
import {
  extractRequestMeta,
  requireAuth,
  requireSuperAdmin,
} from "@/lib/server/auth";
import {
  getAdminUsersFromDb,
  getArticlesFromDb,
  getCompanyProfilesFromDb,
  getDivisionSlidersFromDb,
  getGalleryFromDb,
  getGeneralInfoFromDb,
  getHeroBusinessesFromDb,
  getPartnersFromDb,
  replaceAdminUsersInDb,
  replaceArticlesInDb,
  replaceCompanyProfilesInDb,
  replaceDivisionSlidersInDb,
  replaceGalleryInDb,
  replaceHeroBusinessesInDb,
  replacePartnersInDb,
  upsertGeneralInfoInDb,
  writeAuditLog,
} from "@/lib/server/repositories";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const includeAll = req.nextUrl.searchParams.get("all") === "true";

  try {
    switch (resource) {
      case "heroBusinesses":
        return NextResponse.json({ success: true, data: getHeroBusinessesFromDb(false) });

      case "divisionSliders":
        return NextResponse.json({ success: true, data: getDivisionSlidersFromDb() });

      case "companyProfiles":
        return NextResponse.json({ success: true, data: getCompanyProfilesFromDb(false) });

      case "partners":
        return NextResponse.json({ success: true, data: getPartnersFromDb(false) });

      case "articles":
        return NextResponse.json({ success: true, data: getArticlesFromDb(includeAll) });

      case "gallery": {
        const publishedOnly = req.nextUrl.searchParams.get("publishedOnly") === "true";
        return NextResponse.json({ success: true, data: getGalleryFromDb(publishedOnly) });
      }

      case "generalInfo":
        return NextResponse.json({ success: true, data: getGeneralInfoFromDb() });

      case "adminUsers": {
        const auth = requireAuth(req);
        if ("response" in auth) return auth.response;
        return NextResponse.json({ success: true, data: getAdminUsersFromDb(false) });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown resource: ${resource}` },
          { status: 404 }
        );
    }
  } catch (err: any) {
    console.error(`GET /api/data/${resource} error:`, err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load data from SQLite." },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  const meta = extractRequestMeta(req);

  const auth = resource === "adminUsers" ? requireSuperAdmin(req) : requireAuth(req);
  if ("response" in auth) return auth.response;

  try {
    const body = await req.json().catch(() => ({}));
    const payload = body?.data ?? body;

    switch (resource) {
      case "heroBusinesses": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of panels." }, { status: 400 });
        }
        const diff = replaceHeroBusinessesInDb(payload, auth.user.email);
        writeAuditLog({
          user: auth.user,
          action: "UPDATE",
          entityType: "heroBusinesses",
          summary: `Updated Hero Business Panels (${diff.previousCount} → ${diff.nextCount} panels${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getHeroBusinessesFromDb(false) });
      }

      case "divisionSliders": {
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected division sliders map." }, { status: 400 });
        }
        const diff = replaceDivisionSlidersInDb(payload, auth.user.email);
        writeAuditLog({
          user: auth.user,
          action: "UPDATE",
          entityType: "divisionSliders",
          summary: `Updated Division Hero Sliders across ${Object.keys(payload).length} entities.`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getDivisionSlidersFromDb() });
      }

      case "companyProfiles": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of company profiles." }, { status: 400 });
        }
        const diff = replaceCompanyProfilesInDb(payload, auth.user.email);
        writeAuditLog({
          user: auth.user,
          action: "UPDATE",
          entityType: "companyProfiles",
          summary: `Updated PDF Company Profiles (${diff.previousCount} → ${diff.nextCount} profiles${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getCompanyProfilesFromDb(false) });
      }

      case "partners": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of partners." }, { status: 400 });
        }
        const diff = replacePartnersInDb(payload, auth.user.email);
        writeAuditLog({
          user: auth.user,
          action: "UPDATE",
          entityType: "partners",
          summary: `Updated Business Partners (${diff.previousCount} → ${diff.nextCount} partners${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getPartnersFromDb(false) });
      }

      case "articles": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of articles." }, { status: 400 });
        }
        const diff = replaceArticlesInDb(payload, auth.user.email);
        const action =
          diff.diff.added.length > 0 && diff.diff.removed.length === 0
            ? "CREATE"
            : diff.diff.removed.length > 0 && diff.diff.added.length === 0
              ? "DELETE"
              : "UPDATE";
        writeAuditLog({
          user: auth.user,
          action,
          entityType: "articles",
          summary: `Saved Articles (${diff.previousCount} → ${diff.nextCount} articles${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getArticlesFromDb(false) });
      }

      case "gallery": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of gallery albums." }, { status: 400 });
        }
        const diff = replaceGalleryInDb(payload, auth.user.email);
        const action =
          diff.diff.added.length > 0 && diff.diff.removed.length === 0
            ? "CREATE"
            : diff.diff.removed.length > 0 && diff.diff.added.length === 0
              ? "DELETE"
              : "UPDATE";
        writeAuditLog({
          user: auth.user,
          action,
          entityType: "gallery",
          summary: `Saved Photo Gallery (${diff.previousCount} → ${diff.nextCount} albums${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getGalleryFromDb(false) });
      }

      case "generalInfo": {
        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected general info object." }, { status: 400 });
        }
        const diff = upsertGeneralInfoInDb(payload, auth.user.email);
        const changedKeys = Object.keys(diff.changedFields);
        writeAuditLog({
          user: auth.user,
          action: "UPDATE",
          entityType: "generalInfo",
          entityId: "1",
          summary:
            changedKeys.length > 0
              ? `Updated General Company Info (${changedKeys.join(", ")}).`
              : "Saved General Company Info (no field values changed).",
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getGeneralInfoFromDb() });
      }

      case "adminUsers": {
        if (!Array.isArray(payload)) {
          return NextResponse.json({ success: false, error: "Expected an array of admin users." }, { status: 400 });
        }
        const diff = replaceAdminUsersInDb(payload, auth.user.email);
        const action =
          diff.diff.added.length > 0 && diff.diff.removed.length === 0
            ? "CREATE"
            : diff.diff.removed.length > 0 && diff.diff.added.length === 0
              ? "DELETE"
              : "UPDATE";
        writeAuditLog({
          user: auth.user,
          action,
          entityType: "adminUsers",
          summary: `Updated Admin Users (${diff.previousCount} → ${diff.nextCount} accounts${diffSummary(diff.diff)}).`,
          details: diff,
          meta,
        });
        return NextResponse.json({ success: true, data: getAdminUsersFromDb(false) });
      }

      default:
        return NextResponse.json(
          { success: false, error: `Unknown resource: ${resource}` },
          { status: 404 }
        );
    }
  } catch (err: any) {
    console.error(`PUT /api/data/${resource} error:`, err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to save data to SQLite." },
      { status: 500 }
    );
  }
}

function diffSummary(diff: { added: string[]; removed: string[] }): string {
  const parts: string[] = [];
  if (diff.added.length > 0) parts.push(`+${diff.added.length} added`);
  if (diff.removed.length > 0) parts.push(`-${diff.removed.length} removed`);
  return parts.length > 0 ? `; ${parts.join(", ")}` : "";
}
