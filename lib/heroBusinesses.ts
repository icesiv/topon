import {
  Building2,
  FileCheck2,
  Ship,
  Fish,
  Truck,
  Briefcase,
  Globe,
  PackageCheck,
  Leaf,
  ShieldCheck,
  Anchor,
  Store,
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

export const ICON_MAP: Record<string, LucideIcon> = {
  Building2,
  FileCheck2,
  Ship,
  Fish,
  Truck,
  Briefcase,
  Globe,
  PackageCheck,
  Leaf,
  ShieldCheck,
  Anchor,
  Store,
};

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);

export const DEFAULT_BUSINESS_LOGOS: Record<string, string> = {
  topontech: "/images/logo/topon-tech.png",
  topexpress: "/images/logo/tel.png",
  dailyshipping: "/images/logo/dsl.png",
  toponagro: "/images/logo/topon-agro.png",
  toponsolution: "/images/logo/topon-solution.png",
};

export interface BusinessPanelData {
  id: string;
  number: string;
  name: string;
  name_short: string;
  category: string;
  tagline: string;
  fullTagline: string;
  href: string;
  image: string;
  iconName: string;
  logo?: string;
  order?: number;
  status?: "draft" | "published";
  isDeleted?: boolean;
}

export interface BusinessPanel extends Omit<BusinessPanelData, "iconName"> {
  icon: LucideIcon;
  iconName: string;
  logo: string;
}

export const DEFAULT_BUSINESS_PANELS: BusinessPanelData[] = [
  {
    id: "topexpress",
    number: "01",
    name: "Top Express Limited",
    name_short: "TEL",
    category: "Customs Clearing & Forwarding (C&F)",
    tagline: "Licensed C&F Brokerage, Port Clearance & NBR Tariff Advisory",
    fullTagline:
      "Licensed customs brokerage delivering precision documentation, tariff classification, and zero-demurrage container release across Chittagong Port and Dhaka ICD.",
    href: "/entities/express-topexpress",
    image: "/images/topexpress_hero.jpg",
    iconName: "FileCheck2",
    logo: "/images/logo/tel.png",
    order: 0,
    status: "published",
  },
  {
    id: "dailyshipping",
    number: "02",
    name: "Daily Shipping & Logistics",
    name_short: "DSL",
    category: "International Freight Forwarding",
    tagline: "Ocean FCL/LCL, Expedited Air Cargo & Multimodal Logistics",
    fullTagline:
      "Comprehensive international cargo shipping linking Bangladesh to worldwide trade lanes via global container lines and priority air freight charters.",
    href: "/entities/logistics-dailyshipping",
    image: "/images/dailyshipping_hero.jpg",
    iconName: "Ship",
    logo: "/images/logo/dsl.png",
    order: 1,
    status: "published",
  },
  {
    id: "topontech",
    number: "03",
    name: "Top On-Tech",
    name_short: "Tech",
    category: "Multi-Sector Import, Export & Trading",
    tagline:
      "Multi-sector import, export, and trading enterprise connecting global suppliers with diverse markets.",
    fullTagline:
      "Top On-Tech is a multi-sector import, export, and trading enterprise that connects global suppliers with diverse markets through reliable B2B sourcing and delivery coordination.",
    href: "/entities/trading-topontech",
    image: "/images/topontech_hero.jpg",
    iconName: "Building2",
    logo: "/images/logo/topon-tech.png",
    order: 2,
    status: "published",
  },
  {
    id: "toponagro",
    number: "04",
    name: "Top On-Agro Farm",
    name_short: "Agro",
    category: "Commercial Fisheries & Aquaculture",
    tagline: "Sustainable Fish Farming, Hatcheries & Nationwide Cold Chain",
    fullTagline:
      "High-density aerated biofloc pond farming, certified pathogen-free fingerling hatcheries, and refrigerated cold-chain distribution to metropolitan wholesale markets.",
    href: "/entities/agro-toponagro",
    image: "/images/toponagro_hero.jpg",
    iconName: "Fish",
    logo: "/images/logo/topon-agro.png",
    order: 3,
    status: "published",
  },
  {
    id: "toponsolution",
    number: "05",
    name: "Top On-Solution",
    name_short: "Solution",
    category: "Corporate Consultancy & Business Advisory",
    tagline: "Company Setup, Regulatory Compliance, Tax, VAT & Trade Advisory",
    fullTagline:
      "Top On-Solution provides consultancy and practical support for company setup, regulatory compliance, tax, VAT, customs, trade, audit, sourcing and other business requirements.",
    href: "/entities/consultancy-toponsolution",
    image: "/images/toponsolution_hero.jpg",
    iconName: "Briefcase",
    logo: "/images/logo/topon-solution.png",
    order: 4,
    status: "published",
  },
];

export function resolveBusinessPanel(data: BusinessPanelData): BusinessPanel {
  const icon = ICON_MAP[data.iconName] || Building2;
  const logo =
    data.logo ||
    DEFAULT_BUSINESS_LOGOS[data.id] ||
    (data.name?.toLowerCase().includes("solution")
      ? "/images/logo/topon-solution.png"
      : data.name?.toLowerCase().includes("agro")
        ? "/images/logo/topon-agro.png"
        : data.name?.toLowerCase().includes("daily") || data.name?.toLowerCase().includes("shipping")
          ? "/images/logo/dsl.png"
          : data.name?.toLowerCase().includes("express")
            ? "/images/logo/tel.png"
            : "/images/logo/topon-tech.png");

  return {
    ...data,
    icon,
    logo,
  };
}

export function resolveBusinessPanels(dataList: BusinessPanelData[]): BusinessPanel[] {
  return dataList.map(resolveBusinessPanel);
}

const CACHE_KEY = "sqlite:heroBusinesses";
const EVENT_NAME = "topon_hero_businesses_changed";

export async function fetchHeroBusinesses(useCache: boolean = true): Promise<BusinessPanelData[]> {
  if (useCache) {
    const cached = getCached<BusinessPanelData[]>(CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  const data = await apiGetResource<BusinessPanelData[]>("heroBusinesses");
  if (Array.isArray(data) && data.length > 0) {
    const active = data.filter((p) => !p.isDeleted);
    setCache(CACHE_KEY, active, 120000);
    return active;
  }

  return DEFAULT_BUSINESS_PANELS;
}

export function subscribeHeroBusinesses(
  onUpdate: (panels: BusinessPanelData[]) => void
): Unsubscribe | null {
  if (typeof window === "undefined") {
    onUpdate(DEFAULT_BUSINESS_PANELS);
    return null;
  }

  let active = true;

  fetchHeroBusinesses(false).then((panels) => {
    if (active) onUpdate(panels);
  });

  const handleChange = (e: Event) => {
    const evt = e as CustomEvent<BusinessPanelData[]>;
    if (Array.isArray(evt.detail)) {
      onUpdate(evt.detail.filter((p) => !p.isDeleted));
    } else {
      fetchHeroBusinesses(false).then((panels) => {
        if (active) onUpdate(panels);
      });
    }
  };

  window.addEventListener(EVENT_NAME, handleChange);

  return () => {
    active = false;
    window.removeEventListener(EVENT_NAME, handleChange);
  };
}

export async function saveHeroBusinesses(
  panels: BusinessPanelData[],
  _userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await apiPutResource<BusinessPanelData[]>("heroBusinesses", panels);
  if (!res.success) {
    return { success: false, error: res.error || "Failed to save hero business panels." };
  }

  const saved = Array.isArray(res.data) ? res.data : panels;
  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 120000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}
