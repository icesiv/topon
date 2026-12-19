import { NextRequest, NextResponse } from "next/server";
import { extractRequestMeta, requireSuperAdmin } from "@/lib/server/auth";
import { purgeSoftDeletedInDb, writeAuditLog } from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if ("response" in auth) return auth.response;

  const meta = extractRequestMeta(req, "/admin?tab=system");

  try {
    const { retentionDays = 30 } = await req.json().catch(() => ({}));
    const days = Math.max(0, Number(retentionDays) || 30);
    const result = purgeSoftDeletedInDb(days);

    writeAuditLog({
      user: auth.user,
      action: "PURGE",
      entityType: "system",
      summary: `Ran ${days}-day soft-delete purge: removed ${result.totalPurged} record(s).`,
      details: result,
      meta,
    });

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Purge error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to purge deleted records." },
      { status: 500 }
    );
  }
}
