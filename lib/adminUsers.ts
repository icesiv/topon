import {
  Unsubscribe,
  apiGetResource,
  apiPutResource,
  clearCache,
  getCached,
  setCache,
} from "./api-client";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Editor";
  status: "Active" | "Pending" | "Suspended";
  createdAt: string;
  lastLogin?: string;
  password?: string;
  hasPassword?: boolean;
  updatedAt?: string;
  isDeleted?: boolean;
}

export const DEFAULT_ADMIN_USERS: AdminUser[] = [
  {
    id: "admin_1",
    name: "Md. Abdullah Al Mamun",
    email: "mamun@toponbd.com",
    role: "Super Admin",
    status: "Active",
    createdAt: "2024-01-01",
    lastLogin: "Never",
  },
];

const CACHE_KEY = "sqlite:adminUsers";
const EVENT_NAME = "topon_admin_users_changed";

export async function fetchAdminUsers(useCache: boolean = true): Promise<AdminUser[]> {
  if (useCache) {
    const cached = getCached<AdminUser[]>(CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  const data = await apiGetResource<AdminUser[]>("adminUsers");
  if (Array.isArray(data)) {
    const active = data.filter((u) => !u.isDeleted);
    setCache(CACHE_KEY, active, 30000);
    return active;
  }

  return [];
}

export function subscribeAdminUsers(
  onUpdate: (users: AdminUser[]) => void
): Unsubscribe | null {
  if (typeof window === "undefined") {
    onUpdate([]);
    return null;
  }

  let active = true;

  fetchAdminUsers(false).then((users) => {
    if (active) onUpdate(users);
  });

  const handleChange = (e: Event) => {
    const evt = e as CustomEvent<AdminUser[]>;
    if (Array.isArray(evt.detail)) {
      onUpdate(evt.detail.filter((u) => !u.isDeleted));
    } else {
      fetchAdminUsers(false).then((users) => {
        if (active) onUpdate(users);
      });
    }
  };

  window.addEventListener(EVENT_NAME, handleChange);

  return () => {
    active = false;
    window.removeEventListener(EVENT_NAME, handleChange);
  };
}

export async function saveAdminUsers(
  users: AdminUser[],
  _userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await apiPutResource<AdminUser[]>("adminUsers", users);
  if (!res.success) {
    return { success: false, error: res.error || "Failed to save admin users." };
  }

  const saved = Array.isArray(res.data) ? res.data : users;
  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 30000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  if (!email) return null;
  const clean = email.trim().toLowerCase();
  const users = await fetchAdminUsers(false);
  return users.find((u) => u.email.trim().toLowerCase() === clean && !u.isDeleted) || null;
}

export async function recordAdminLogin(_email: string): Promise<void> {
  // Handled server-side inside /api/auth/login
}
