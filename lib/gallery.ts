import {
  Unsubscribe,
  apiGetResource,
  apiPutResource,
  clearCache,
  getCached,
  setCache,
} from "./api-client";

export interface GalleryItem {
  id: string;
  slug: string; // url/folder slug, used for public/images/gallary/[slug]
  title: string;
  description: string;
  caption?: string; // backwards compatibility alias
  date?: string; // optional date e.g. "2026", "October 2026", "2026-10-08"
  category?: string; // legacy optional field
  coverImage?: string; // primary cover image
  imageUrl?: string; // backwards compatibility alias for coverImage
  images: string[]; // MULTIPLE images in this gallery album
  order: number;
  status: "published" | "draft";
  isFeatured?: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export const PRESET_GALLERY_CATEGORIES: string[] = [];

export function normalizeGalleryItem(
  item: Partial<GalleryItem> & Record<string, any>,
  index: number = 0
): GalleryItem {
  // Support both images array and legacy imageUrl/coverImage
  const rawImages = Array.isArray(item.images) && item.images.length > 0
    ? item.images.filter(Boolean)
    : [];

  const legacyImg = item.imageUrl || item.coverImage;
  const images = rawImages.length > 0
    ? rawImages
    : (legacyImg ? [legacyImg] : ["/images/dailyshipping_hero.jpg"]);

  const cover = item.coverImage || item.imageUrl || images[0] || "/images/dailyshipping_hero.jpg";
  const title = item.title || "Untitled Gallery Album";
  const description = item.description || item.caption || "";

  const slug =
    item.slug ||
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") ||
    `gallery-${index + 1}`;

  const timestamp = new Date().toISOString();

  return {
    id: item.id || `gal_${Date.now()}_${index}`,
    slug,
    title,
    description,
    caption: description,
    date: item.date || "",
    category: item.category || "",
    coverImage: cover,
    imageUrl: cover,
    images,
    order: typeof item.order === "number" ? item.order : index,
    status: item.status === "draft" ? "draft" : "published",
    isFeatured: Boolean(item.isFeatured),
    updatedAt: item.updatedAt || timestamp,
    updatedBy: item.updatedBy || "admin",
  };
}

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "gal_1",
    slug: "md-mamun-delegations",
    title: "International Trade Mission & Bilateral Delegation",
    coverImage: "/images/gallary/md_mamun/mamun1.jpeg",
    imageUrl: "/images/gallary/md_mamun/mamun1.jpeg",
    images: [
      "/images/gallary/md_mamun/mamun1.jpeg",
      "/images/gallary/md_mamun/mamun2.jpeg",
      "/images/gallary/md_mamun/mamun3.jpeg",
      "/images/gallary/md_mamun/mamun4.jpeg",
      "/images/gallary/md_mamun/mamun10.jpeg",
    ],
    description: "Group CEO Md. Abdullah Al Mamun leading high-level bilateral trade and commerce discussions with international enterprise partners.",
    caption: "Group CEO Md. Abdullah Al Mamun leading high-level bilateral trade and commerce discussions with international enterprise partners.",
    date: "2026",
    order: 0,
    status: "published",
    isFeatured: true,
  },
  {
    id: "gal_2",
    slug: "chittagong-port-operations",
    title: "Chittagong Port & Maritime Operations Review",
    coverImage: "/images/dailyshipping_hero.jpg",
    imageUrl: "/images/dailyshipping_hero.jpg",
    images: [
      "/images/dailyshipping_hero.jpg",
      "/images/dailyshipping_slide_1.jpg",
      "/images/dailyshipping_slide_2.jpg",
    ],
    description: "Daily Shipping & Logistics port operations team overseeing international container vessel berth turnaround and cargo dispatch.",
    caption: "Daily Shipping & Logistics port operations team overseeing international container vessel berth turnaround and cargo dispatch.",
    date: "2026",
    order: 1,
    status: "published",
    isFeatured: true,
  },
  {
    id: "gal_3",
    slug: "executive-strategic-council",
    title: "Executive Strategic Council & Board Meeting",
    coverImage: "/images/gallary/md_mamun/mamun2.jpeg",
    imageUrl: "/images/gallary/md_mamun/mamun2.jpeg",
    images: [
      "/images/gallary/md_mamun/mamun2.jpeg",
      "/images/boardroom_team.jpg",
    ],
    description: "Top On Group leadership convened for the annual strategic expansion review across trade, shipping, and sustainable agro operations.",
    caption: "Top On Group leadership convened for the annual strategic expansion review across trade, shipping, and sustainable agro operations.",
    date: "2025",
    order: 2,
    status: "published",
    isFeatured: false,
  },
  {
    id: "gal_4",
    slug: "customs-clearing-desk",
    title: "Customs Clearing & Regulatory Compliance Desk",
    coverImage: "/images/customs_cnf.jpg",
    imageUrl: "/images/customs_cnf.jpg",
    images: [
      "/images/customs_cnf.jpg",
      "/images/hero_port.jpg",
    ],
    description: "Licensed C&F operational specialists navigating ASYCUDA World electronic Bill of Entry clearance across major customs houses.",
    caption: "Licensed C&F operational specialists navigating ASYCUDA World electronic Bill of Entry clearance across major customs houses.",
    date: "2026",
    order: 3,
    status: "published",
    isFeatured: false,
  },
  {
    id: "gal_5",
    slug: "industry-excellence-accolade",
    title: "Industry Excellence & Commerce Accolade",
    coverImage: "/images/gallary/md_mamun/mamun3.jpeg",
    imageUrl: "/images/gallary/md_mamun/mamun3.jpeg",
    images: [
      "/images/gallary/md_mamun/mamun3.jpeg",
      "/images/gallary/md_mamun/mamun12.jpeg",
    ],
    description: "Recognition ceremony honoring pioneering supply chain leadership, regulatory compliance, and cross-border commercial excellence.",
    caption: "Recognition ceremony honoring pioneering supply chain leadership, regulatory compliance, and cross-border commercial excellence.",
    date: "2025",
    order: 4,
    status: "published",
    isFeatured: true,
  },
  {
    id: "gal_6",
    slug: "air-cargo-express-hub",
    title: "Air Cargo & Express Express Clearance Hub",
    coverImage: "/images/air_cargo.jpg",
    imageUrl: "/images/air_cargo.jpg",
    images: [
      "/images/air_cargo.jpg",
      "/images/topexpress_hero.jpg",
    ],
    description: "Time-critical cargo operations at Hazrat Shahjalal International Airport Cargo Village, Dhaka.",
    caption: "Time-critical cargo operations at Hazrat Shahjalal International Airport Cargo Village, Dhaka.",
    date: "2026",
    order: 5,
    status: "published",
    isFeatured: false,
  },
  {
    id: "gal_7",
    slug: "overseas-sourcing-summit",
    title: "Corporate Partnership & Overseas Sourcing Summit",
    coverImage: "/images/gallary/md_mamun/mamun4.jpeg",
    imageUrl: "/images/gallary/md_mamun/mamun4.jpeg",
    images: [
      "/images/gallary/md_mamun/mamun4.jpeg",
      "/images/trading_sourcing.jpg",
    ],
    description: "Collaborative engagement with international manufacturing suppliers and industrial capital goods distributors.",
    caption: "Collaborative engagement with international manufacturing suppliers and industrial capital goods distributors.",
    date: "2025",
    order: 6,
    status: "published",
    isFeatured: false,
  },
  {
    id: "gal_8",
    slug: "sustainable-fisheries-harvest",
    title: "Sustainable Fisheries & Hatchery Harvest",
    coverImage: "/images/fisheries_farm.jpg",
    imageUrl: "/images/fisheries_farm.jpg",
    images: [
      "/images/fisheries_farm.jpg",
      "/images/agro_farm.jpg",
    ],
    description: "High-density scientific biofloc aquaculture facility yielding premium commercial export-grade species.",
    caption: "High-density scientific biofloc aquaculture facility yielding premium commercial export-grade species.",
    date: "2026",
    order: 7,
    status: "published",
    isFeatured: false,
  },
];

const CACHE_KEY = "sqlite:gallery";
const EVENT_NAME = "topon_gallery_changed";

export async function fetchGallery(useCache: boolean = true): Promise<GalleryItem[]> {
  if (useCache) {
    const cached = getCached<GalleryItem[]>(CACHE_KEY);
    if (cached && cached.length > 0) return cached;
  }

  const data = await apiGetResource<GalleryItem[]>("gallery", "publishedOnly=true");
  if (Array.isArray(data) && data.length > 0) {
    const normalized = data.map((item, idx) => normalizeGalleryItem(item, idx));
    setCache(CACHE_KEY, normalized, 120000);
    return normalized;
  }

  return DEFAULT_GALLERY;
}

export function subscribeGallery(
  onUpdate: (items: GalleryItem[]) => void
): Unsubscribe | null {
  if (typeof window === "undefined") {
    onUpdate(DEFAULT_GALLERY);
    return null;
  }

  let active = true;

  apiGetResource<GalleryItem[]>("gallery").then((data) => {
    if (!active) return;
    if (Array.isArray(data) && data.length > 0) {
      const normalized = data.map((item, idx) => normalizeGalleryItem(item, idx));
      setCache(CACHE_KEY, normalized, 120000);
      onUpdate(normalized);
    } else {
      onUpdate(DEFAULT_GALLERY);
    }
  });

  const handleChange = (e: Event) => {
    const evt = e as CustomEvent<GalleryItem[]>;
    if (Array.isArray(evt.detail)) {
      onUpdate(evt.detail);
    }
  };

  window.addEventListener(EVENT_NAME, handleChange);

  return () => {
    active = false;
    window.removeEventListener(EVENT_NAME, handleChange);
  };
}

export async function saveGallery(
  items: GalleryItem[],
  userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const timestamp = new Date().toISOString();
  const normalized = items.map((item, idx) => ({
    ...normalizeGalleryItem(item, idx),
    order: idx,
    updatedAt: item.updatedAt || timestamp,
    updatedBy: item.updatedBy || userEmail || "admin",
  }));

  const res = await apiPutResource<GalleryItem[]>("gallery", normalized);
  if (!res.success) {
    return {
      success: false,
      error: res.error || "Failed to save gallery",
    };
  }

  const saved = Array.isArray(res.data) ? res.data : normalized;
  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 120000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}
