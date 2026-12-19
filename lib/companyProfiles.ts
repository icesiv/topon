import {
  Building2,
  Ship,
  Truck,
  Fish,
  Briefcase,
  FileText,
  FileDown,
  Globe,
  PackageCheck,
  ShieldCheck,
  Anchor,
  Store,
  FileCheck2,
  LucideIcon,
} from "lucide-react";
import {
  Unsubscribe,
  apiGetResource,
  apiPutResource,
  clearCache,
  getCached,
  setCache,
} from "./api-client";

export interface CompanyProfile {
  id: string;
  name: string;
  badge: string;
  pdfUrl: string;
  filename: string;
  iconName?: string;
  size: string;
  order?: number;
  status?: "published" | "draft";
  isDeleted?: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export const PROFILE_ICON_MAP: Record<string, LucideIcon> = {
  Truck,
  Ship,
  Building2,
  Fish,
  Briefcase,
  FileText,
  FileDown,
  FileCheck2,
  Globe,
  PackageCheck,
  ShieldCheck,
  Anchor,
  Store,
};

export const AVAILABLE_PROFILE_ICONS = Object.keys(PROFILE_ICON_MAP);

export const DEFAULT_COMPANY_PROFILES: CompanyProfile[] = [
  {
    id: "prof_tel",
    name: "Top Express Limited",
    badge: "Customs C&F",
    pdfUrl: "/profiles/TEL-profile.pdf",
    filename: "TEL-profile.pdf",
    iconName: "Truck",
    size: "4.9 MB",
    order: 0,
    status: "published",
  },
  {
    id: "prof_dsl",
    name: "Daily Shipping & Logistics",
    badge: "Freight Forwarding",
    pdfUrl: "/profiles/DSL-profile.pdf",
    filename: "DSL-profile.pdf",
    iconName: "Ship",
    size: "933 KB",
    order: 1,
    status: "published",
  },
  {
    id: "prof_topontech",
    name: "Top On-Tech",
    badge: "Trading House",
    pdfUrl: "/profiles/TopOnTech-profile.pdf",
    filename: "TopOnTech-profile.pdf",
    iconName: "Building2",
    size: "738 KB",
    order: 2,
    status: "published",
  },
  {
    id: "prof_toponagro",
    name: "Top On-Agro Farm",
    badge: "Fisheries & Agro",
    pdfUrl: "/profiles/TopOnAgro-profile.pdf",
    filename: "TopOnAgro-profile.pdf",
    iconName: "Fish",
    size: "1.0 MB",
    order: 3,
    status: "published",
  },
  {
    id: "prof_toponsolution",
    name: "Top On-Solution",
    badge: "Business Advisory & Professional Services",
    pdfUrl: "/profiles/TopOnSolution-profile.pdf",
    filename: "TopOnSolution-profile.pdf",
    iconName: "Briefcase",
    size: "529 KB",
    order: 4,
    status: "published",
  },
];

const CACHE_KEY = "sqlite:companyProfiles";
const EVENT_NAME = "topon_company_profiles_changed";

export async function fetchCompanyProfiles(useCache: boolean = true): Promise<CompanyProfile[]> {
  if (useCache) {
    const cached = getCached<CompanyProfile[]>(CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  const data = await apiGetResource<CompanyProfile[]>("companyProfiles");
  if (Array.isArray(data) && data.length > 0) {
    const active = data
      .filter((p) => !p.isDeleted)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setCache(CACHE_KEY, active, 120000);
    return active;
  }

  return DEFAULT_COMPANY_PROFILES;
}

export function subscribeCompanyProfiles(
  onUpdate: (profiles: CompanyProfile[]) => void
): Unsubscribe | null {
  onUpdate(DEFAULT_COMPANY_PROFILES);

  if (typeof window === "undefined") {
    return null;
  }

  let active = true;

  fetchCompanyProfiles(false).then((profiles) => {
    if (active) onUpdate(profiles);
  });

  const handleChange = (e: Event) => {
    const evt = e as CustomEvent<CompanyProfile[]>;
    if (Array.isArray(evt.detail)) {
      onUpdate(
        evt.detail
          .filter((p) => !p.isDeleted)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      );
    } else {
      fetchCompanyProfiles(false).then((profiles) => {
        if (active) onUpdate(profiles);
      });
    }
  };

  window.addEventListener(EVENT_NAME, handleChange);

  return () => {
    active = false;
    window.removeEventListener(EVENT_NAME, handleChange);
  };
}

export async function saveCompanyProfiles(
  profiles: CompanyProfile[],
  _userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await apiPutResource<CompanyProfile[]>("companyProfiles", profiles);
  if (!res.success) {
    return {
      success: false,
      error: res.error || "Failed to save company profiles.",
    };
  }

  const saved = Array.isArray(res.data) ? res.data : profiles;
  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 120000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}
