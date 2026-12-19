import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  destroySession,
  extractRequestMeta,
  getSessionUser,
} from "@/lib/server/auth";
import { writeAuditLog } from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  const user = getSessionUser(req);
  const meta = extractRequestMeta(req, "/admin");
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  destroySession(token);

  if (user) {
    writeAuditLog({
      user,
      action: "LOGOUT",
      entityType: "auth",
      entityId: user.uid,
      summary: `${user.displayName} (${user.email}) signed out of the admin panel.`,
      meta,
    });
  }

  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  return res;
}
