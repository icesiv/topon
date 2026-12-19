import {
  Unsubscribe,
  apiGetResource,
  apiPutResource,
  clearCache,
  getCached,
  setCache,
} from "./api-client";

export interface GeneralInfoData {
  id?: string;
  companyName: string;
  tagline: string;
  description?: string;
  dhakaPhone: string;
  ctgPhone: string;
  email: string;
  headOfficeAddress: string;
  chattogramOfficeAddress: string;
  operatingHours: string;
  facebookUrl: string;
  linkedinUrl: string;
  whatsappNumber: string;
  status?: "draft" | "published" | "archived";
  isDeleted?: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export const DEFAULT_GENERAL_INFO: GeneralInfoData = {
  companyName: "Top On Group",
  tagline: "BUILT ON TRUST",
  description:
    "A premier multi-sector conglomerate empowering trade through import/export sourcing, licensed customs clearing, global freight forwarding, commercial fisheries, and corporate consultancy.",
  dhakaPhone: "01711-775280",
  ctgPhone: "01711-775281",
  email: "info@toponbd.com",
  headOfficeAddress:
    "House: Ka/11 (1st Floor), Matbar Bari Moasjid Road, Jagannathpur, Bashundhara, Vatara, Dhaka-1229",
  chattogramOfficeAddress:
    "Suraiya Mansion (6th Floor), 30 Agrabad Commercial Area, Chattogram-4100",
  operatingHours: "Sat – Thu: 10:00 AM – 07:00 PM (GMT+6)",
  facebookUrl: "https://www.facebook.com/topongroup",
  linkedinUrl: "https://www.linkedin.com/company/top-on-group",
  whatsappNumber: "+8801700000000",
  status: "published",
  isDeleted: false,
};

const CACHE_KEY = "sqlite:generalInfo";
const EVENT_NAME = "topon_general_info_changed";

export function getGeneralInfoSync(): GeneralInfoData {
  const cached = getCached<GeneralInfoData>(CACHE_KEY);
  if (cached) return cached;
  return DEFAULT_GENERAL_INFO;
}

export async function fetchGeneralInfo(useCache: boolean = true): Promise<GeneralInfoData> {
  if (useCache) {
    const cached = getCached<GeneralInfoData>(CACHE_KEY);
    if (cached) return cached;
  }

  const data = await apiGetResource<GeneralInfoData>("generalInfo");
  if (data && typeof data === "object") {
    const merged = { ...DEFAULT_GENERAL_INFO, ...data };
    setCache(CACHE_KEY, merged, 120000);
    return merged;
  }

  return DEFAULT_GENERAL_INFO;
}

export function subscribeGeneralInfo(
  onUpdate: (info: GeneralInfoData) => void
): Unsubscribe {
  onUpdate(getGeneralInfoSync());

  if (typeof window === "undefined") {
    return () => {};
  }

  let active = true;

  fetchGeneralInfo(false).then((info) => {
    if (active) onUpdate(info);
  });

  const handleLocalChange = (e: Event) => {
    const customEvt = e as CustomEvent<GeneralInfoData>;
    if (customEvt.detail) {
      setCache(CACHE_KEY, customEvt.detail, 120000);
      onUpdate(customEvt.detail);
    } else {
      fetchGeneralInfo(false).then((info) => {
        if (active) onUpdate(info);
      });
    }
  };

  window.addEventListener(EVENT_NAME, handleLocalChange);

  return () => {
    active = false;
    window.removeEventListener(EVENT_NAME, handleLocalChange);
  };
}

export async function saveGeneralInfo(
  info: Partial<GeneralInfoData>,
  _userEmail?: string
): Promise<{ success: boolean; error?: string }> {
  const res = await apiPutResource<Partial<GeneralInfoData>>("generalInfo", info);
  if (!res.success) {
    return { success: false, error: res.error || "Failed to save general info." };
  }

  const saved: GeneralInfoData = {
    ...DEFAULT_GENERAL_INFO,
    ...((res.data as Partial<GeneralInfoData>) || info),
  };

  clearCache(CACHE_KEY);
  setCache(CACHE_KEY, saved, 120000);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: saved }));
  }

  return { success: true };
}
