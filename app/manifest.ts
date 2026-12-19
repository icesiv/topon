import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Top On Group | Customs Clearance, Freight Forwarding & Trading",
    short_name: "Top On Group",
    description:
      "Diversified Bangladesh business group delivering customs clearing & forwarding (C&F), freight forwarding, international trading, commercial aquaculture, and corporate consultancy.",
    start_url: "/",
    display: "standalone",
    background_color: "#040C18",
    theme_color: "#0B2240",
    icons: [
      {
        src: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon-256.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
