import fs from "fs";
import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/server/auth";
import { getDbPath } from "@/lib/server/db";
import { getDatabaseStats } from "@/lib/server/repositories";

export async function GET(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if ("response" in auth) return auth.response;

  try {
    const dbPath = getDbPath();
    const exists = fs.existsSync(dbPath);
    const sizeBytes = exists ? fs.statSync(dbPath).size : 0;
    const stats = getDatabaseStats();

    return NextResponse.json({
      success: true,
      engine: "SQLite (better-sqlite3, WAL mode)",
      dbPath,
      exists,
      sizeBytes,
      stats,
      checkedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("GET /api/admin/status error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to read SQLite status." },
      { status: 500 }
    );
  }
}
