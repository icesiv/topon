import { getCurrentAdminLocation } from "./api-client";

export interface AuthSessionUser {
  uid: string;
  email: string | null;
  displayName?: string | null;
  role: "Super Admin" | "Editor";
  isMock?: boolean;
}

const AUTH_EVENT_NAME = "topon_auth_state_changed";

function broadcastAuth(user: AuthSessionUser | null) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT_NAME, { detail: user }));
  }
}

/**
 * Login administrator via SQLite-backed session API (/api/auth/login)
 */
export async function loginAdmin(
  email: string,
  pass: string
): Promise<{ success: boolean; user?: AuthSessionUser; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !pass) {
    return { success: false, error: "Please enter both email and password." };
  }

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: JSON.stringify({ email: cleanEmail, password: pass }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.user) {
      return { success: false, error: data.error || "Invalid credentials." };
    }

    const user: AuthSessionUser = data.user;
    broadcastAuth(user);
    return { success: true, user };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Network error during login.",
    };
  }
}

/**
 * Log out administrator and destroy server session
 */
export async function logoutAdmin(): Promise<{ success: boolean; error?: string }> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: {
        "x-admin-location": getCurrentAdminLocation(),
      },
    });
  } catch (err) {
    console.warn("Logout request error:", err);
  }
  broadcastAuth(null);
  return { success: true };
}

/**
 * Change password for the currently logged-in administrator
 */
export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  if (newPassword.length < 6) {
    return { success: false, error: "New password must be at least 6 characters long." };
  }

  try {
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      return { success: false, error: data.error || "Failed to update password." };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Network error updating password." };
  }
}

/**
 * Update display name / role for the currently logged-in administrator
 */
export async function updateAdminProfile(
  displayName: string,
  role?: "Super Admin" | "Editor"
): Promise<{ success: boolean; user?: AuthSessionUser; error?: string }> {
  try {
    const res = await fetch("/api/auth/profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: JSON.stringify({ displayName: displayName.trim(), role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success || !data.user) {
      return { success: false, error: data.error || "Failed to update profile." };
    }
    broadcastAuth(data.user);
    return { success: true, user: data.user };
  } catch (err: any) {
    return { success: false, error: err?.message || "Network error updating profile." };
  }
}

/**
 * Subscribe to auth state changes backed by /api/auth/me
 */
export function subscribeToAuthState(
  callback: (user: AuthSessionUser | null) => void
): () => void {
  if (typeof window === "undefined") {
    callback(null);
    return () => {};
  }

  let active = true;

  fetch("/api/auth/me", { cache: "no-store" })
    .then((res) => res.json())
    .then((data) => {
      if (!active) return;
      callback(data?.authenticated && data?.user ? data.user : null);
    })
    .catch(() => {
      if (!active) return;
      callback(null);
    });

  const handleAuthEvent = (e: Event) => {
    const evt = e as CustomEvent<AuthSessionUser | null>;
    callback(evt.detail ?? null);
  };

  window.addEventListener(AUTH_EVENT_NAME, handleAuthEvent);

  return () => {
    active = false;
    window.removeEventListener(AUTH_EVENT_NAME, handleAuthEvent);
  };
}
