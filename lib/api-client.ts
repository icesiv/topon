export type Unsubscribe = () => void;

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttlMs: number;
}

const memoryCache = new Map<string, CacheEntry<any>>();

export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > entry.ttlMs) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCache<T>(key: string, data: T, ttlMs: number = 60000): void {
  memoryCache.set(key, { data, timestamp: Date.now(), ttlMs });
}

export function clearCache(keyPattern?: string): void {
  if (!keyPattern) {
    memoryCache.clear();
    return;
  }
  Array.from(memoryCache.keys()).forEach((key) => {
    if (key.includes(keyPattern)) {
      memoryCache.delete(key);
    }
  });
}

export function getCurrentAdminLocation(): string {
  if (typeof window === "undefined") return "/admin";
  return `${window.location.pathname}${window.location.search}`;
}

export async function apiGetResource<T>(resource: string, query?: string): Promise<T | null> {
  if (typeof window === "undefined") return null;
  try {
    const url = `/api/data/${resource}${query ? `?${query}` : ""}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.success) return null;
    return json.data as T;
  } catch (err) {
    console.warn(`API GET /api/data/${resource} failed:`, err);
    return null;
  }
}

export async function apiPutResource<T>(
  resource: string,
  data: T
): Promise<{ success: boolean; data?: T; error?: string }> {
  if (typeof window === "undefined") {
    return { success: false, error: "Cannot mutate from client helper on server." };
  }
  try {
    const res = await fetch(`/api/data/${resource}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-admin-location": getCurrentAdminLocation(),
      },
      body: JSON.stringify({ data }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json?.success) {
      return {
        success: false,
        error: json?.error || `Failed to save ${resource} (HTTP ${res.status}).`,
      };
    }
    return { success: true, data: json.data as T };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || `Network error while saving ${resource}.`,
    };
  }
}
