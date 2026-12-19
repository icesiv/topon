import { NextRequest, NextResponse } from "next/server";
import {
  createSession,
  extractRequestMeta,
  setSessionCookie,
} from "@/lib/server/auth";
import { verifyPassword } from "@/lib/server/password";
import {
  getAdminUserRowByEmail,
  recordAdminLoginInDb,
  writeAuditLog,
} from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  const meta = extractRequestMeta(req, "/admin/login");
  try {
    const body = await req.json().catch(() => ({}));
    const cleanEmail = String(body.email || "").trim().toLowerCase();
    const pass = String(body.password || "");

    if (!cleanEmail || !pass) {
      return NextResponse.json(
        { success: false, error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const adminRecord = getAdminUserRowByEmail(cleanEmail);
    if (!adminRecord) {
      writeAuditLog({
        userEmail: cleanEmail,
        action: "LOGIN_FAILED",
        entityType: "auth",
        summary: `Failed login attempt: unregistered email "${cleanEmail}"`,
        meta,
      });
      return NextResponse.json(
        {
          success: false,
          error: `Access Denied: The email "${cleanEmail}" is not registered as an authorized administrator.`,
        },
        { status: 401 }
      );
    }

    if (adminRecord.status !== "Active") {
      writeAuditLog({
        user: {
          uid: adminRecord.id,
          email: adminRecord.email,
          displayName: adminRecord.name,
          role: adminRecord.role,
        },
        action: "LOGIN_FAILED",
        entityType: "auth",
        entityId: adminRecord.id,
        summary: `Blocked login attempt for inactive account (${adminRecord.status})`,
        meta,
      });
      return NextResponse.json(
        {
          success: false,
          error: `Access Denied: Your administrator account is currently marked as "${adminRecord.status}".`,
        },
        { status: 403 }
      );
    }

    if (!verifyPassword(pass, adminRecord.password_hash)) {
      writeAuditLog({
        user: {
          uid: adminRecord.id,
          email: adminRecord.email,
          displayName: adminRecord.name,
          role: adminRecord.role,
        },
        action: "LOGIN_FAILED",
        entityType: "auth",
        entityId: adminRecord.id,
        summary: `Failed login attempt: invalid password for "${adminRecord.email}"`,
        meta,
      });
      return NextResponse.json(
        { success: false, error: "Invalid password. Please check your credentials." },
        { status: 401 }
      );
    }

    const { token, expiresAt } = createSession(adminRecord.id, meta);
    recordAdminLoginInDb(adminRecord.id);

    const sessionUser = {
      uid: adminRecord.id,
      email: adminRecord.email,
      displayName: adminRecord.name,
      role: adminRecord.role === "Super Admin" ? "Super Admin" : "Editor",
    };

    writeAuditLog({
      user: sessionUser,
      action: "LOGIN",
      entityType: "auth",
      entityId: adminRecord.id,
      summary: `${sessionUser.displayName} (${sessionUser.email}) signed in to the admin panel.`,
      meta,
    });

    const res = NextResponse.json({ success: true, user: sessionUser });
    setSessionCookie(res, token, expiresAt);
    return res;
  } catch (err: any) {
    console.error("Login API error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Authentication failed." },
      { status: 500 }
    );
  }
}
