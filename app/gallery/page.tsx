import type { Metadata } from "next";
import PublicGallery from "@/components/PublicGallery";
import { DEFAULT_GALLERY } from "@/lib/gallery";
import { getGalleryFromDb } from "@/lib/server/repositories";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate & Port Operations Photo Gallery | Top On Group",
  description:
    "Explore photographic highlights of Top On Group's maritime port operations, international trade delegations, executive leadership summits, and logistics fleet.",
  keywords: [
    "Top On Group Gallery",
    "Chittagong Port Operations Photos",
    "Md. Abdullah Al Mamun Photos",
    "Daily Shipping Logistics Gallery",
    "Bangladesh Freight Forwarding Photos",
    "Customs Clearing C&F Operations",
    "Top On Group Media",
  ],
};

export default async function GalleryPage() {
  const items = getGalleryFromDb(true);
  return <PublicGallery initialItems={items.length > 0 ? items : DEFAULT_GALLERY} />;
}
