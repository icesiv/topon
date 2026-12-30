import type { Metadata } from "next";
import Link from "next/link";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import DivisionTabs from "@/components/DivisionTabs";
import LeadershipSpotlight from "@/components/LeadershipSpotlight";
import SustainabilitySection from "@/components/SustainabilitySection";
import BusinessPartnersSection from "@/components/BusinessPartnersSection";
import WhyChooseUsSection from "@/components/WhyChooseUsSection";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Top On Group — C&F Agent, Freight Forwarding, Trading & Import Bangladesh",
  description:
    "Top On Group offers licensed customs clearing & forwarding (C&F), freight forwarding, international trading & import sourcing across Bangladesh ports.",
  path: "/",
  absoluteTitle: true,
  image: "/images/hero_port.jpg",
  imageAlt:
    "Top On Group — Customs clearing & forwarding (C&F), freight forwarding, trading, and import company in Bangladesh",
  keywords: [
    "Customs Clearing & Forwarding Agent Bangladesh",
    "Customs Clearing & Forwarding Company Bangladesh",
    "C&F Agent Bangladesh",
    "Freight Forwarding Agent Bangladesh",
    "Freight Forwarding Company Bangladesh",
    "Trading Company Bangladesh",
    "Import Company Bangladesh",
    "Import Export Bangladesh",
    "Chittagong Port C&F Agent",
    "Dhaka Freight Forwarder",
    "Top On Group",
    "Top Express Limited",
    "Daily Shipping & Logistics",
    "Top On-Tech",
  ],
});

export default function HomePage() {
  return (
    <div className=" bg-slate-50 text-slate-900">
      {/* 1. HERO SEGMENT */}
      <HeroSection />

      {/* 1B. PRIMARY SEO / AI ENTITY SUMMARY & SINGLE H1 */}
      <section className="bg-[#0B2240] text-white border-b border-brand-gold/30 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold font-serif tracking-tight text-white leading-snug">
              Customs Clearing &amp; Forwarding (C&amp;F), Freight Forwarding, Trading &amp; Import Company in Bangladesh
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Top On Group connects global trade with Bangladesh&apos;s ports through licensed C&amp;F brokerage, ocean &amp; air freight forwarding, and B2B industrial import sourcing.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0 text-xs font-semibold">
            <Link
              href="/entities/express-topexpress"
              className="px-4 py-2 rounded-lg bg-brand-gold/15 hover:bg-brand-gold hover:text-[#0B2240] border border-brand-gold/40 text-brand-gold transition-colors"
            >
              C&amp;F Agent (Top Express)
            </Link>
            <Link
              href="/entities/logistics-dailyshipping"
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
            >
              Freight Forwarding (Daily Shipping)
            </Link>
            <Link
              href="/entities/trading-topontech"
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors"
            >
              Trading &amp; Import (Top On-Tech)
            </Link>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <AboutSection />

      {/* 4. BUSINESS DIVISIONS (Top On-Tech, Top Express, Daily Shipping, Top On-Agro) */}
      <DivisionTabs />

      {/* 5. LEADERSHIP SPOTLIGHT */}
      <LeadershipSpotlight />

      {/* 3. BUSINESS PARTNERS & STRATEGIC CLIENTS */}
      <BusinessPartnersSection />

      {/* 6. SUSTAINABILITY & ESG COMMITMENT */}
      <SustainabilitySection />

      {/* 7. WHY CHOOSE US SECTION */}
      <WhyChooseUsSection />
    </div>
  );
}
