import { NextRequest, NextResponse } from "next/server";
import { extractRequestMeta, requireSuperAdmin } from "@/lib/server/auth";
import { seedSqliteDatabase } from "@/lib/server/seeder";

export async function POST(req: NextRequest) {
  const auth = requireSuperAdmin(req);
  if ("response" in auth) return auth.response;

  const meta = extractRequestMeta(req, "/admin?tab=system");
  const result = seedSqliteDatabase({
    user: auth.user,
    meta,
    preserveExistingAdmins: true,
  });

  if (!result.success) {
    return NextResponse.json(result, { status: 500 });
  }
  return NextResponse.json(result);
}
