import { NextRequest, NextResponse } from "next/server";
import { extractRequestMeta, requireAuth } from "@/lib/server/auth";
import { verifyPassword } from "@/lib/server/password";
import {
  getAdminUserRowById,
  updateAdminPasswordInDb,
  writeAuditLog,
} from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("response" in auth) return auth.response;
  const meta = extractRequestMeta(req, "/admin");

  try {
    const body = await req.json().catch(() => ({}));
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const row = getAdminUserRowById(auth.user.uid);
    if (!row) {
      return NextResponse.json(
        { success: false, error: "Administrator account not found." },
        { status: 404 }
      );
    }

    if (!verifyPassword(currentPassword, row.password_hash)) {
      return NextResponse.json(
        { success: false, error: "The current password you entered is incorrect." },
        { status: 400 }
      );
    }

    updateAdminPasswordInDb(auth.user.uid, newPassword);

    writeAuditLog({
      user: auth.user,
      action: "PASSWORD_CHANGE",
      entityType: "auth",
      entityId: auth.user.uid,
      summary: `${auth.user.displayName} (${auth.user.email}) changed their account password.`,
      meta,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Change password error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update password." },
      { status: 500 }
    );
  }
}
