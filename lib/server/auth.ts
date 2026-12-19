import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "topon_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface ServerSessionUser {
  uid: string;
  email: string;
  displayName: string;
  role: "Super Admin" | "Editor";
}

export interface RequestContextMeta {
  ipAddress: string;
  geoLocation: string;
  userAgent: string;
  location: string;
}

export function extractRequestMeta(req: NextRequest, fallbackLocation?: string): RequestContextMeta {
  const forwardedFor = req.headers.get("x-forwarded-for");
  const realIp = req.headers.get("x-real-ip");
  const cfIp = req.headers.get("cf-connecting-ip");
  const rawIp =
    (forwardedFor ? forwardedFor.split(",")[0].trim() : null) ||
    realIp?.trim() ||
    cfIp?.trim() ||
    "127.0.0.1";

  const city = req.headers.get("x-vercel-ip-city") || req.headers.get("cf-ipcity") || "";
  const region = req.headers.get("x-vercel-ip-country-region") || req.headers.get("cf-region") || "";
  const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "";

  let geoLocation = "";
  const geoParts = [city, region, country].map((p) => p.trim()).filter(Boolean);
  if (geoParts.length > 0) {
    geoLocation = geoParts.join(", ");
  } else if (rawIp === "127.0.0.1" || rawIp === "::1" || rawIp === "localhost") {
    geoLocation = "Localhost";
  } else {
    geoLocation = `IP: ${rawIp}`;
  }

  const userAgent = (req.headers.get("user-agent") || "Unknown").slice(0, 300);

  const headerLocation = req.headers.get("x-admin-location")?.trim();
  let location = headerLocation || fallbackLocation || "";
  if (!location) {
    const referer = req.headers.get("referer");
    if (referer) {
      try {
        const u = new URL(referer);
        location = u.pathname + u.search;
      } catch {
        location = req.nextUrl.pathname;
      }
    } else {
      location = req.nextUrl.pathname;
    }
  }

  return {
    ipAddress: rawIp,
    geoLocation,
    userAgent,
    location: location.slice(0, 200),
  };
}

export function createSession(
  userId: string,
  meta: Pick<RequestContextMeta, "ipAddress" | "userAgent">
): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);

  // Clean up expired sessions opportunistically
  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(now.toISOString());

  db.prepare(
    `INSERT INTO admin_sessions (token, user_id, created_at, expires_at, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(token, userId, now.toISOString(), expires.toISOString(), meta.ipAddress, meta.userAgent);

  return { token, expiresAt: expires.toISOString() };
}

export function destroySession(token: string | undefined): void {
  if (!token) return;
  const db = getDb();
  db.prepare("DELETE FROM admin_sessions WHERE token = ?").run(token);
}

export function getSessionUser(req: NextRequest): ServerSessionUser | null {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const db = getDb();
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT u.id, u.email, u.name, u.role, u.status, u.is_deleted, s.expires_at
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: string;
        email: string;
        name: string;
        role: string;
        status: string;
        is_deleted: number;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (row.expires_at <= nowIso || row.is_deleted === 1 || row.status !== "Active") {
    destroySession(token);
    return null;
  }

  return {
    uid: row.id,
    email: row.email,
    displayName: row.name,
    role: row.role === "Super Admin" ? "Super Admin" : "Editor",
  };
}

export function setSessionCookie(res: NextResponse, token: string, expiresAt: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
    secure: process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIES !== "true",
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function requireAuth(req: NextRequest): { user: ServerSessionUser } | { response: NextResponse } {
  const user = getSessionUser(req);
  if (!user) {
    return {
      response: NextResponse.json(
        { success: false, error: "Authentication required. Please log in to the admin panel." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export function requireSuperAdmin(req: NextRequest): { user: ServerSessionUser } | { response: NextResponse } {
  const auth = requireAuth(req);
  if ("response" in auth) return auth;
  if (auth.user.role !== "Super Admin") {
    return {
      response: NextResponse.json(
        { success: false, error: "Super Admin privileges are required for this action." },
        { status: 403 }
      ),
    };
  }
  return auth;
}
