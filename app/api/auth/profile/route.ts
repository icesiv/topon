import { NextRequest, NextResponse } from "next/server";
import { extractRequestMeta, requireAuth } from "@/lib/server/auth";
import {
  updateAdminProfileInDb,
  writeAuditLog,
} from "@/lib/server/repositories";

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("response" in auth) return auth.response;
  const meta = extractRequestMeta(req, "/admin");

  try {
    const body = await req.json().catch(() => ({}));
    const displayName = String(body.displayName || "").trim();
    if (!displayName) {
      return NextResponse.json(
        { success: false, error: "Display name cannot be empty." },
        { status: 400 }
      );
    }

    // Only Super Admin may change role
    const requestedRole =
      auth.user.role === "Super Admin" &&
      (body.role === "Super Admin" || body.role === "Editor")
        ? body.role
        : auth.user.role;

    updateAdminProfileInDb(auth.user.uid, displayName, requestedRole);

    const updatedUser = {
      ...auth.user,
      displayName,
      role: requestedRole,
    };

    writeAuditLog({
      user: updatedUser,
      action: "PROFILE_UPDATE",
      entityType: "adminUsers",
      entityId: auth.user.uid,
      summary: `Updated profile for ${auth.user.email} (name: "${displayName}", role: "${requestedRole}").`,
      details: {
        before: { displayName: auth.user.displayName, role: auth.user.role },
        after: { displayName, role: requestedRole },
      },
      meta,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (err: any) {
    console.error("Update profile error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update profile." },
      { status: 500 }
    );
  }
}
