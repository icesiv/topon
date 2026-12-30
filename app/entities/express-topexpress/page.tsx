import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import TopExpressHeroSlider from "@/components/TopExpressHeroSlider";
import EntityBreadcrumb from "@/components/EntityBreadcrumb";
import EntityFaqSection, { EntityFaqItem } from "@/components/EntityFaqSection";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";
import {
  Truck,
  PackageCheck,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Navigation,
  Layers,
  ArrowRight,
  Zap,
  FileCheck2,
  FileDown,
  Ship,
  Globe2,
  BookOpen,
} from "lucide-react";

const PAGE_PATH = "/entities/express-topexpress";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = buildPageMetadata({
  title: "Customs Clearing & Forwarding Agent (C&F) Bangladesh | Top Express",
  description:
    "Top Express Limited is a licensed customs clearing & forwarding (C&F) agent and company in Bangladesh serving Chittagong, Dhaka, Mongla & Benapole ports.",
  path: PAGE_PATH,
  absoluteTitle: true,
  image: "/images/topexpress_hero.jpg",
  imageAlt:
    "Top Express Limited — Licensed customs clearing & forwarding (C&F) agent and company in Bangladesh",
  keywords: [
    "Customs Clearing & Forwarding Agent Bangladesh",
    "Customs Clearing & Forwarding Company Bangladesh",
    "C&F Agent Bangladesh",
    "C&F Company Bangladesh",
    "C&F Agent Chittagong Port",
    "C&F Agent Chattogram",
    "C&F Agent Dhaka Airport HSIA",
    "C&F Agent Kamalapur ICD",
    "C&F Agent Benapole",
    "C&F Agent Mongla Port",
    "Licensed Customs Broker Bangladesh",
    "Import Customs Clearance Bangladesh",
    "Export Customs Clearance Bangladesh",
    "ASYCUDA World Bill of Entry",
    "Customs Clearing Agent for Import",
    "Top Express Limited",
    "Shahabuddin Enterprise 1990",
    "Bonded Transit & Linehaul Logistics",
    "Top On Group",
  ],
});

const TOP_EXPRESS_FAQS: EntityFaqItem[] = [
  {
    question: "What services does Top Express Limited provide in Bangladesh?",
    answer:
      "Top Express Limited provides two integrated capabilities under Top On Group: licensed Customs Clearing & Forwarding (C&F) brokerage (evolved from Shahabuddin Enterprise, Est. 1990) and nationwide express courier & B2B linehaul logistics covering all 64 districts of Bangladesh.",
  },
  {
    question: "Which ports and customs houses does Top Express Limited cover?",
    answer:
      "Top Express Limited operates across major Bangladesh gateways including Chittagong Port, Mongla Port, Benapole Land Port, Dhaka Airport (HSIA), Kamalapur ICD, and Pangaon Inland Container Terminal, coordinating pre-arrival documentation, Bill of Entry filing, and zero-demurrage release.",
  },
  {
    question: "What vehicle capacities and delivery SLAs are available for B2B linehaul?",
    answer:
      "Top Express Limited operates a dedicated covered van and truck fleet ranging from 1-ton to 20-ton capacity for scheduled inter-district linehaul corridors, factory replenishment, and time-definite same-day or next-day express dispatch across Dhaka, Chattogram, Sylhet, Khulna, and all 64 districts.",
  },
  {
    question: "How is Top Express Limited connected to Shahabuddin Enterprise and Top On Group?",
    answer:
      "Top On Group's heritage began in 1990 with Shahabuddin Enterprise, a government-approved Customs Clearing & Forwarding business. As part of its corporate evolution, Shahabuddin Enterprise transitioned into a limited company under the name Top Express Limited.",
  },
  {
    question: "Can Top Express Limited coordinate international freight and sourcing together?",
    answer:
      "Yes. Through sister entities Daily Shipping & Logistics (international ocean and air freight forwarding) and Top On-Tech (industrial import/export sourcing), clients receive a single coordinated window from overseas factory pickup through customs clearance and final domestic delivery.",
  },
];

const entityJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${PAGE_URL}#organization`,
      name: "Top Express Limited",
      alternateName: "Shahabuddin Enterprise",
      foundingDate: "1990",
      url: PAGE_URL,
      logo: `${SITE_URL}/images/logo/tel.png`,
      image: `${SITE_URL}/images/topexpress_hero.jpg`,
      email: "info@toponbd.com",
      telephone: "+8801711775280",
      description:
        "Licensed customs clearing & forwarding (C&F) agency and nationwide express courier & B2B linehaul logistics fleet in Bangladesh, evolved from Shahabuddin Enterprise (Est. 1990).",
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      areaServed: [
        { "@type": "Country", name: "Bangladesh" },
        { "@type": "City", name: "Dhaka" },
        { "@type": "City", name: "Chattogram" },
        { "@type": "City", name: "Mongla" },
        { "@type": "City", name: "Benapole" },
        { "@type": "City", name: "Sylhet" },
        { "@type": "City", name: "Khulna" },
      ],
      address: {
        "@type": "PostalAddress",
        streetAddress:
          "House: Ka/11 (1st Floor), Matbar Bari Moasjid Road, Jagannathpur, Bashundhara, Vatara",
        addressLocality: "Dhaka",
        postalCode: "1229",
        addressCountry: "BD",
      },
      knowsAbout: [
        "Customs Clearing & Forwarding (C&F)",
        "ASYCUDA World Bill of Entry Filing",
        "Express Courier & Document Dispatch",
        "B2B Linehaul Covered Van Fleet",
        "Bonded Warehouse Transit",
        "Project Cargo & Oversized Transport",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Top Express Limited Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Licensed Customs Clearing & Forwarding (C&F)",
              description:
                "Zero-demurrage customs brokerage across Chittagong Port, Mongla, Benapole, and Dhaka Airport/ICD.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Same-Day & Next-Day Express Delivery",
              description:
                "Time-sensitive document and parcel dispatch across Dhaka metropolitan and divisional hubs.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "B2B Linehaul & Fleet Distribution",
              description:
                "1-ton to 20-ton GPS-tracked covered van and heavy truck corridors covering all 64 districts.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "E-Commerce & Enterprise Fulfillment",
              description:
                "COD settlement cycles (24-48h), reverse logistics, and manifest integration.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Project Cargo & Bonded Transit",
              description:
                "Dedicated point-to-point transport for oversized, bonded, and high-value industrial equipment.",
            },
          },
        ],
      },
    },
  ],
};

export default function TopExpressPage() {
  const serviceCategories = [
    {
      icon: FileCheck2,
      title: "Licensed Customs Clearing & Forwarding (C&F)",
      description:
        "Government-approved customs brokerage evolved from Shahabuddin Enterprise (Est. 1990), operating across Chittagong, Mongla, Benapole, and Dhaka Airport/ICD.",
      features: [
        "Pre-arrival audit & electronic Bill of Entry (ASYCUDA World)",
        "NBR tariff classification & HS Code verification",
        "Zero-demurrage port release & bonded transit coordination",
      ],
    },
    {
      icon: Zap,
      title: "Same-Day & Next-Day Express Delivery",
      description:
        "Guaranteed time-sensitive document and parcel dispatch across Dhaka metropolitan and major divisional economic hubs including Chattogram, Sylhet, and Khulna.",
      features: [
        "Real-time GPS tracking & delivery timestamps",
        "Dedicated corporate dispatch runners",
        "Secure tamper-proof sealed packaging",
      ],
    },
    {
      icon: Truck,
      title: "B2B Linehaul & Fleet Distribution",
      description:
        "Dedicated covered van fleets and heavy trucks for bulk corporate inventory transfer, manufacturing plant replenishment, and retail warehouse distribution.",
      features: [
        "Fleet ranging from 1-ton to 20-ton covered trucks",
        "Scheduled inter-district linehaul corridors across 64 districts",
        "Comprehensive transit insurance & liability cover",
      ],
    },
    {
      icon: PackageCheck,
      title: "E-Commerce & Enterprise Fulfillment",
      description:
        "Tailored fulfillment solutions for modern e-commerce enterprises and commercial distributors with automated cash-on-delivery (COD) management.",
      features: [
        "Rapid 24-48h COD settlement cycle",
        "Reverse logistics & returns reconciliation",
        "Bulk shipment API & manifest integrations",
      ],
    },
    {
      icon: Layers,
      title: "Project Cargo & Scheduled Logistics",
      description:
        "Customized movement of sensitive high-value equipment, exhibition cargo, promotional assets, and factory installations with end-to-end supervision.",
      features: [
        "On-ground logistics coordinators at pickup and drop",
        "Specialized loading and unloading equipment",
        "Direct point-to-point dedicated routing",
      ],
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(entityJsonLd) }}
      />

      {/* 1. Full-Width Hero Slider */}
      <TopExpressHeroSlider />

      {/* Breadcrumb Navigation */}
      <EntityBreadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Group Entities", path: "/entities" },
          { name: "Top Express Limited", path: PAGE_PATH },
        ]}
      />

      {/* 2. Overview Banner with Single Semantic H1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden shadow-xl border border-slate-200">
            <div className="relative h-80 sm:h-96 w-full">
              <Image
                src="/images/air_cargo.jpg"
                alt="Top Express Limited customs brokerage and rapid transit logistics operations in Bangladesh"
                fill
                quality={80}
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2240]/90 via-transparent to-transparent flex items-end p-6">
              <div className="text-white space-y-1">
                <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                  Licensed C&amp;F &amp; Express Fleet
                </span>
                <p className="text-xs text-slate-200">
                  Port customs clearance paired with GPS-tracked nationwide commercial fleet vehicles.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold text-[#0B2240] uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              Evolved from Shahabuddin Enterprise (Est. 1990)
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#0B2240] leading-tight">
              Customs Clearing &amp; Forwarding (C&amp;F) Agent &amp; Company in Bangladesh — Top Express Limited
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed">
              Top Express Limited is a licensed <strong>Customs Clearing &amp; Forwarding (C&amp;F) agent and company in Bangladesh</strong>—evolved from Shahabuddin Enterprise (Est. 1990)—handling import and export customs clearance paired with a disciplined <strong>express courier and B2B linehaul fleet</strong> across all 64 districts. From Chittagong Port, Mongla, Benapole, Dhaka Airport (HSIA), Kamalapur ICD, and Pangaon to your factory gate, cargo clears with zero demurrage.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <Navigation className="w-4 h-4 text-brand-navy" />
                <div className="font-bold text-[#0B2240]">64 Districts Covered</div>
                <p className="text-[11px] text-slate-500">Scheduled inter-district network</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <ShieldCheck className="w-4 h-4 text-brand-navy" />
                <div className="font-bold text-[#0B2240]">Zero-Demurrage C&amp;F</div>
                <p className="text-[11px] text-slate-500">Sea, air, rail &amp; land port desks</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/contact#quote"
                className="px-5 py-2.5 rounded-xl bg-[#0B2240] hover:bg-brand-navyDark text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md inline-flex items-center space-x-2"
              >
                <span>Request C&amp;F or Transit Quote</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
              </Link>
              <a
                href="/profiles/TEL-profile.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0B2240] font-semibold text-xs inline-flex items-center space-x-2 transition-colors border border-slate-200"
              >
                <FileDown className="w-3.5 h-3.5 text-brand-goldDark" />
                <span>Company Profile (PDF)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Service Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-navy font-bold text-xs uppercase tracking-wider mb-3">
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-3xl font-bold font-serif text-[#0B2240]">
            Customs Brokerage &amp; <span className="text-gold-gradient">Express Logistics Solutions</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {serviceCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-8 border border-slate-200 shadow-lg hover:border-brand-gold hover:shadow-xl transition-all duration-300 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0B2240] text-brand-gold flex items-center justify-center shadow-md">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0B2240] font-serif">{cat.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  {cat.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-start space-x-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Strategic Advantages & Synergistic Group Entities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#0B2240] rounded-3xl p-8 sm:p-12 text-white border border-brand-gold/30 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                The Top Express Guarantee
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold font-serif">
                Built on Institutional Trust &amp; Operational Precision
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                As part of Top On Group, Top Express Limited leverages integrated customs clearance, port linkages, and corporate supply chain infrastructure to offer reliable speed and full regulatory transparency across Bangladesh.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/contact#quote"
                  className="px-6 py-3 rounded-xl bg-brand-gold text-brand-navy hover:bg-brand-goldLight font-bold text-xs uppercase tracking-wider transition-all shadow-gold inline-flex items-center space-x-2"
                >
                  <span>Book C&amp;F or Corporate Transit</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/articles/customs-clearance-cnf-operations-guide-bangladesh"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs inline-flex items-center space-x-2 border border-white/20 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-brand-gold" />
                  <span>Read C&amp;F Operations Guide</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-3">
              <Link
                href="/entities/logistics-dailyshipping"
                className="p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-brand-gold/50 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Ship className="w-5 h-5 text-brand-gold shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white">Daily Shipping &amp; Logistics</div>
                    <div className="text-xs text-slate-300 truncate">Ocean (FCL/LCL) &amp; Air Freight Forwarding</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-brand-gold shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/entities/trading-topontech"
                className="p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 hover:border-brand-gold/50 transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Globe2 className="w-5 h-5 text-brand-gold shrink-0" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-white">Top On-Tech</div>
                    <div className="text-xs text-slate-300 truncate">Industrial Sourcing, Import &amp; Export Trading</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-brand-gold shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ Section (with matching FAQPage JSON-LD) */}
      <EntityFaqSection
        groupName="top-express"
        heading="Top Express Limited — Key Questions Answered"
        subheading="Essential details about our licensed C&F customs brokerage, port desks, and 64-district express logistics network in Bangladesh."
        faqs={TOP_EXPRESS_FAQS}
      />
    </div>
  );
}
