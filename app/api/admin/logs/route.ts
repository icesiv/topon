import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/server/auth";
import { queryAuditLogs } from "@/lib/server/repositories";

export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if ("response" in auth) return auth.response;

  try {
    const sp = req.nextUrl.searchParams;
    const search = sp.get("search") || "";
    const action = sp.get("action") || "ALL";
    const entityType = sp.get("entityType") || "ALL";
    const limit = Number(sp.get("limit") || 50);
    const offset = Number(sp.get("offset") || 0);

    const result = queryAuditLogs({
      search,
      action,
      entityType,
      limit: Number.isFinite(limit) ? limit : 50,
      offset: Number.isFinite(offset) ? offset : 0,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err: any) {
    console.error("GET /api/admin/logs error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to load audit logs." },
      { status: 500 }
    );
  }
}
