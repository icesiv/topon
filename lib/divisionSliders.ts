import {
  Unsubscribe,
  apiGetResource,
  apiPutResource,
  clearCache,
  getCached,
  setCache,
} from "./api-client";

export interface DivisionSlideData {
  id: string | number;
  image: string;
  category: string;
  headline: string;
}

export type DivisionKey =
  | "topexpress"
  | "dailyshipping"
  | "topontech"
  | "toponagro"
  | "toponsolution";

export interface DivisionMeta {
  key: DivisionKey;
  name: string;
  badge: string;
  route: string;
  logo: string;
}

export const DIVISION_META_LIST: DivisionMeta[] = [
  {
    key: "topexpress",
    name: "Top Express Limited",
    badge: "Customs C&F",
    route: "/entities/express-topexpress",
    logo: "/images/logo/tel.png",
  },
  {
    key: "dailyshipping",
    name: "Daily Shipping & Logistics",
    badge: "Freight Forwarding",
    route: "/entities/logistics-dailyshipping",
    logo: "/images/logo/dsl.png",
  },
  {
    key: "topontech",
    name: "Top On-Tech",
    badge: "Import, Export & Trading",
    route: "/entities/trading-topontech",
    logo: "/images/logo/topon-tech.png",
  },
  {
    key: "toponagro",
    name: "Top On-Agro Farm",
    badge: "Fisheries & Aquaculture",
    route: "/entities/agro-toponagro",
    logo: "/images/logo/topon-agro.png",
  },
  {
    key: "toponsolution",
    name: "Top On-Solution",
    badge: "Corporate Advisory",
    route: "/entities/consultancy-toponsolution",
    logo: "/images/logo/topon-solution.png",
  },
];

export const DEFAULT_DIVISION_SLIDES: Record<DivisionKey, DivisionSlideData[]> = {
  topexpress: [
    {
      id: "topexpress_1",
      image: "/images/topexpress_slide_1.jpg",
      category: "Express Road Logistics & Linehaul Fleet",
      headline: "Modern covered van and linehaul fleet operating 24/7 across Bangladesh.",
    },
    {
      id: "topexpress_2",
      image: "/images/topexpress_slide_2.jpg",
      category: "Customs Clearing & Forwarding (C&F)",
      headline: "Expert customs brokerage with zero demurrage across Chittagong, Mongla & Benapole.",
    },
    {
      id: "topexpress_3",
      image: "/images/topexpress_slide_3.jpg",
      category: "Air Cargo & Rapid Parcel Dispatch",
      headline: "Guaranteed time-critical courier and international air express connectivity.",
    },
    {
      id: "topexpress_4",
      image: "/images/topexpress_slide_4.jpg",
      category: "Heavy Project Cargo & Terminal Transit",
      headline: "Specialized oversized transport, bonded transit, and secure industrial logistics.",
    },
  ],
  dailyshipping: [
    {
      id: "dailyshipping_1",
      image: "/images/dailyshipping_slide_1.jpg",
      category: "Maritime Container Shipping",
      headline: "Direct ocean vessel coordination handling 20,000+ TEUs annually at Chittagong Port.",
    },
    {
      id: "dailyshipping_2",
      image: "/images/dailyshipping_slide_2.jpg",
      category: "Container Freight Station (CFS) & Depot",
      headline: "Off-dock depot management, container de-stuffing, and secured storage yards.",
    },
    {
      id: "dailyshipping_3",
      image: "/images/dailyshipping_hero.jpg",
      category: "Global Ocean Freight Forwarding",
      headline: "Seamless FCL and LCL container cargo links across Asia, Europe, and the Americas.",
    },
    {
      id: "dailyshipping_4",
      image: "/images/customs_cnf.jpg",
      category: "Licensed Port C&F & Trade Compliance",
      headline: "High-speed customs clearance, port liaison, and tariff advisory.",
    },
  ],
  topontech: [
    {
      id: "topontech_1",
      image: "/images/topontech_slide_1.jpg",
      category: "Industrial Machinery & Spare Parts",
      headline: "Precision CNC tooling, automated plant equipment & verified OEM spares.",
    },
    {
      id: "topontech_2",
      image: "/images/topontech_slide_2.jpg",
      category: "Chemical & Raw Material Supply",
      headline: "High-grade industrial chemicals, polymers & reagents with full COA & MSDS.",
    },
    {
      id: "topontech_3",
      image: "/images/topontech_slide_3.jpg",
      category: "Textile Fabrics & Production Inputs",
      headline: "Woven & knit fabrics, specialized yarns, and RMG production inputs.",
    },
    {
      id: "topontech_4",
      image: "/images/topontech_slide_4.jpg",
      category: "Electronics & Tech Hardware",
      headline: "Commercial B2B electronics, LED drivers, automation & custom components.",
    },
  ],
  toponagro: [
    {
      id: "toponagro_1",
      image: "/images/toponagro_hero.jpg",
      category: "Commercial Biofloc Aquaculture",
      headline: "High-density scientific biofloc fish farming with strict water parameters.",
    },
    {
      id: "toponagro_2",
      image: "/images/agro_farm.jpg",
      category: "Sustainable Rural Fisheries",
      headline: "Sprawling freshwater aquaculture ponds promoting sustainable fisheries.",
    },
    {
      id: "toponagro_3",
      image: "/images/fisheries_farm.jpg",
      category: "Certified Hatchery & Breeding",
      headline: "Quality-tested fingerlings and disease-resistant broodstock development.",
    },
    {
      id: "toponagro_4",
      image: "/images/sustainability_bg.jpg",
      category: "Cold Chain & Wholesale Supply",
      headline: "Hygienic iced packaging and temperature-controlled distribution.",
    },
  ],
  toponsolution: [
    {
      id: "toponsolution_1",
      image: "/images/toponsolution_wide.jpg",
      category: "Executive Corporate Advisory",
      headline: "High-level strategic consulting for enterprises entering and expanding in Bangladesh.",
    },
    {
      id: "toponsolution_2",
      image: "/images/toponsolution_hero.jpg",
      category: "RJSC & Statutory Trade Licensing",
      headline: "End-to-end company registration, trade licensing, and regulatory approvals.",
    },
    {
      id: "toponsolution_3",
      image: "/images/boardroom_team.jpg",
      category: "Statutory Audit & Tax Compliance",
      headline: "Comprehensive fiscal guidance, NBR audit liaison, and corporate tax returns.",
    },
    {
      id: "toponsolution_4",
      image: "/images/trading_sourcing.jpg",
      category: "Trade Policy & SRO Strategic Guidance",
      headline: "Expert interpretation of national budget policies, customs tariffs, and commercial law.",
    },
  ],
};

const CACHE_KEY = "sqlite:divisionSliders";
const UPDATE_EVENT_NAME = "topon_division_sliders_changed";

export function getDivisionSlidesSync(key: DivisionKey): DivisionSlideData[] {
  const cached = getCached<Record<DivisionKey, DivisionSlideData[]>>(CACHE_KEY);
  if (cached && cached[key] && cached[key].length > 0) return cached[key];
  return DEFAULT_DIVISION_SLIDES[key];
}

export async function fetchAllDivisionSlides(
  useCache: boolean = true
): Promise<Record<DivisionKey, DivisionSlideData[]>> {
  if (useCache) {
    const cached = getCached<Record<DivisionKey, DivisionSlideData[]>>(CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiGetResource<Record<string, DivisionSlideData[]>>("divisionSliders");
  if (data && typeof data === "object" && Object.keys(data).length > 0) {
    const merged: Record<DivisionKey, DivisionSlideData[]> = {
      ...DEFAULT_DIVISION_SLIDES,
      ...data,
    };
    setCache(CACHE_KEY, merged, 120000);
    return merged;
  }

  return DEFAULT_DIVISION_SLIDES;
}

export function subscribeDivisionSlides(
  divisionKey: DivisionKey,
  onUpdate: (slides: DivisionSlideData[]) => void
): Unsubscribe {
  onUpdate(getDivisionSlidesSync(divisionKey));

  if (typeof window === "undefined") {
    return () => {};
  }

  let active = true;

  fetchAllDivisionSlides(false).then((all) => {
    if (active && all[divisionKey]) {
      onUpdate(all[divisionKey]);
    }
  });

  const handleLocalChange = (e: Event) => {
    const evt = e as CustomEvent<Record<DivisionKey, DivisionSlideData[]>>;
    if (evt.detail && evt.detail[divisionKey]) {
      onUpdate(evt.detail[divisionKey]);
    } else {
      fetchAllDivisionSlides(false).then((all) => {
        if (active && all[divisionKey]) onUpdate(all[divisionKey]);
      });
    }
  };

  window.addEventListener(UPDATE_EVENT_NAME, handleLocalChange);

  return () => {
    active = false;
    window.removeEventListener(UPDATE_EVENT_NAME, handleLocalChange);
  };
}

export async function saveAllDivisionSlides(
  allSlides: Record<DivisionKey, DivisionSlideData[]>,
  _userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await apiPutResource<Record<DivisionKey, DivisionSlideData[]>>(
    "divisionSliders",
    allSlides
  );
  if (!res.success) {
    return { success: false, error: res.error || "Failed to save division sliders." };
  }

  const saved = (res.data || allSlides) as Record<DivisionKey, DivisionSlideData[]>;
  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 120000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}
