import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Cpu,
  FlaskConical,
  Scissors,
  Layers,
  CheckCircle2,
  Globe2,
  FileCheck2,
  ArrowRight,
  FileDown,
  Ship,
  Truck,
  Phone,
  Mail,
} from "lucide-react";
import TopOnTechHeroSlider from "@/components/TopOnTechHeroSlider";
import EntityBreadcrumb from "@/components/EntityBreadcrumb";
import EntityFaqSection, { EntityFaqItem } from "@/components/EntityFaqSection";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

const PAGE_PATH = "/entities/trading-topontech";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = buildPageMetadata({
  title: "Trading & Import Company in Bangladesh | Top On-Tech",
  description:
    "Top On-Tech is a B2B trading and import company in Bangladesh sourcing industrial machinery, OEM spares, chemicals, textiles & electronics globally.",
  path: PAGE_PATH,
  absoluteTitle: true,
  image: "/images/topontech_hero.jpg",
  imageAlt:
    "Top On-Tech — B2B trading and import company in Bangladesh for machinery, chemicals, textiles, and electronics",
  keywords: [
    "Trading Company in Bangladesh",
    "International Trading Company Bangladesh",
    "General Trading Company Dhaka",
    "Import Company Bangladesh",
    "Commercial Importer Bangladesh",
    "B2B Import Sourcing Agent Bangladesh",
    "Import Export Company Bangladesh",
    "Industrial Machinery Importer Bangladesh",
    "OEM Spare Parts Importer Dhaka",
    "Chemical Import Supplier Bangladesh",
    "Textile Fabric Importer RMG",
    "Electronics Importer Bangladesh",
    "China to Bangladesh Import Sourcing",
    "India to Bangladesh Import Agent",
    "Indenting & Sourcing House Bangladesh",
    "LC & Trade Finance Import Support",
    "Top On-Tech",
    "Top On Group",
  ],
});

const TOP_ON_TECH_FAQS: EntityFaqItem[] = [
  {
    question: "What products does Top On-Tech source and import into Bangladesh?",
    answer:
      "Top On-Tech specializes in four core B2B portfolios: industrial machinery & OEM spare parts (including CNC tooling and automated plant equipment), industrial chemicals & raw materials (with COA and MSDS compliance), textile fabrics & RMG production inputs (Oeko-Tex/GOTS compliant), and commercial B2B electronics & custom merchandise.",
  },
  {
    question: "Which countries does Top On-Tech source from?",
    answer:
      "Top On-Tech negotiates directly with Tier-1 manufacturers across China, India, Europe, and Southeast Asia to secure factory-gate pricing, verified OEM warranties, and pre-dispatch technical inspection.",
  },
  {
    question: "Does Top On-Tech assist with LC opening, HS codes, and import documentation?",
    answer:
      "Yes. Top On-Tech provides full documentary support including Letter of Credit (LC) and commercial arrangements, HS Code tariff verification, Certificate of Analysis (COA), Material Safety Data Sheets (MSDS), and regulatory compliance coordination prior to shipment.",
  },
  {
    question: "How are Top On-Tech shipments cleared and delivered inside Bangladesh?",
    answer:
      "All shipments integrate seamlessly with Top On Group's sister entities—Daily Shipping & Logistics for international ocean/air freight forwarding and Top Express Limited for licensed C&F customs clearance and 64-district inland delivery.",
  },
  {
    question: "How can a factory or distributor request a sourcing quote from Top On-Tech?",
    answer:
      "Share your technical specifications, target quantities, or Bills of Material through the RFQ form at https://toponbd.com/contact#quote, email info@toponbd.com, or call +880 1711-775280 (Dhaka HQ).",
  },
];

const entityJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${PAGE_URL}#organization`,
      name: "Top On-Tech",
      url: PAGE_URL,
      logo: `${SITE_URL}/images/logo/topon-tech.png`,
      image: `${SITE_URL}/images/topontech_hero.jpg`,
      email: "info@toponbd.com",
      telephone: "+8801711775280",
      description:
        "Diversified import, export, and B2B industrial sourcing enterprise in Bangladesh connecting factories directly with Tier-1 global manufacturers across machinery, chemicals, textiles, and electronics.",
      parentOrganization: { "@id": `${SITE_URL}/#organization` },
      areaServed: [
        { "@type": "Country", name: "Bangladesh" },
        { "@type": "City", name: "Dhaka" },
        { "@type": "City", name: "Chattogram" },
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
        "Industrial Machinery & CNC Spare Parts",
        "OEM Equipment Procurement",
        "Industrial Chemicals & Raw Materials (COA/MSDS)",
        "Textile Fabrics, Yarns & RMG Inputs",
        "B2B Commercial Electronics Sourcing",
        "Letter of Credit (LC) & Trade Finance Documentation",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Top On-Tech Trading & Sourcing Portfolios",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Industrial Machinery & OEM Spare Parts Sourcing",
              description:
                "Heavy manufacturing equipment, CNC tooling, automated assembly spares, and factory-direct warranties.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Chemical & Raw Material Supply",
              description:
                "Industrial chemicals, polymers, pigments, and process reagents with full MSDS & COA documentation.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Textile Fabrics & RMG Production Inputs",
              description:
                "Oeko-Tex & GOTS compliant woven and knit fabrics, specialized yarns, and garment accessories.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Commercial Electronics & Customized Sourcing",
              description:
                "B2B electronics, testing equipment, LED drivers, and OEM packaging support.",
            },
          },
        ],
      },
    },
  ],
};

export default function TopOnTechPage() {
  const tradingCategories = [
    {
      icon: Cpu,
      title: "Industrial Machinery & Spare Parts",
      description:
        "Procurement of heavy manufacturing equipment, automated assembly spares, precision CNC parts, and processing components from verified global manufacturers.",
      features: [
        "Factory-direct warranties & inspection certificates",
        "Original OEM spare parts verification",
        "Custom technical specs matching and procurement",
      ],
    },
    {
      icon: FlaskConical,
      title: "Chemical & Raw Material Supply",
      description:
        "Sourcing high-grade industrial chemicals, polymers, pigments, and process reagents adhering to international MSDS standards and environmental protocols.",
      features: [
        "Full MSDS & Certificate of Analysis (COA)",
        "Temperature & humidity controlled cargo handling",
        "Bulk container and drum logistics support",
      ],
    },
    {
      icon: Scissors,
      title: "Textile Fabrics & Production Inputs",
      description:
        "Supplying Bangladesh’s booming RMG and textile sector with high-performance woven & knit fabrics, specialized yarns, and garment accessories.",
      features: [
        "Oeko-Tex & GOTS compliant fabric sourcing",
        "Color fastness and GSM laboratory validation",
        "Rapid sample turnaround for production trials",
      ],
    },
    {
      icon: Layers,
      title: "Electronics & Customized Sourcing",
      description:
        "Comprehensive B2B sourcing of consumer electronics, testing equipment, LED drivers, and bespoke commercial merchandise for corporate distributors.",
      features: [
        "Strict quality assurance testing prior to dispatch",
        "Direct manufacturer pricing & LC negotiation",
        "Custom branding and OEM packaging support",
      ],
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20 bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(entityJsonLd) }}
      />

      {/* 1. Hero - Full Width Image Slider */}
      <TopOnTechHeroSlider />

      {/* Breadcrumb Navigation */}
      <EntityBreadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Group Entities", path: "/entities" },
          { name: "Top On-Tech", path: PAGE_PATH },
        ]}
      />

      {/* 2. On-Ground Engineering Inspection Banner with Single Semantic H1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden shadow-xl border border-slate-200">
            <div className="relative h-80 sm:h-96 w-full">
              <Image
                src="/images/trading_sourcing.jpg"
                alt="Top On-Tech quality engineers verifying industrial machinery blueprints and chemical specs in Bangladesh"
                fill
                quality={80}
                sizes="(max-width: 768px) 100vw, 600px"
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2240]/90 via-transparent to-transparent flex items-end p-6">
              <div className="text-white space-y-1">
                <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                  Quality &amp; Technical Verification
                </span>
                <p className="text-xs text-slate-200">
                  Every consignment undergoes rigorous physical and lab verification before clearing Bangladesh ports.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold text-[#0B2240] uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              Import, Export &amp; B2B Procurement
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold font-serif text-[#0B2240] leading-tight">
              International Trading &amp; Import Company in Bangladesh — Top On-Tech
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed">
              Top On-Tech is a B2B <strong>trading and import company in Bangladesh</strong> eliminating procurement bottlenecks for factories and commercial distributors. We source directly from Tier-1 manufacturers across <strong>China, India, Europe, and Southeast Asia</strong>—delivering factory-gate pricing, OEM warranties, LC documentation, and regulatory compliance for industrial machinery, chemicals, textile fabrics, and electronics.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <Globe2 className="w-4 h-4 text-brand-navy" />
                <div className="font-bold text-[#0B2240]">Global Sourcing</div>
                <p className="text-[11px] text-slate-500">Tier-1 certified suppliers</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <FileCheck2 className="w-4 h-4 text-brand-navy" />
                <div className="font-bold text-[#0B2240]">LC &amp; Trade Finance</div>
                <p className="text-[11px] text-slate-500">Complete documentary support</p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/contact#quote"
                className="px-5 py-2.5 rounded-xl bg-[#0B2240] hover:bg-brand-navyDark text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md inline-flex items-center space-x-2"
              >
                <span>Submit Sourcing RFQ</span>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold" />
              </Link>
              <a
                href="/profiles/TopOnTech-profile.pdf"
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

      {/* 3. Sourcing Categories */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-navy font-bold text-xs uppercase tracking-wider mb-3">
            <span>Product Portfolios</span>
          </div>
          <h2 className="text-3xl font-bold font-serif text-[#0B2240]">
            Specialized <span className="text-gold-gradient">Trading Categories</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {tradingCategories.map((cat, idx) => {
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

                <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-700">
                  {cat.features.map((f, fIdx) => (
                    <div key={fIdx} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Quote & Sourcing RFQ + Integrated Logistics Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0B2240] rounded-3xl p-8 sm:p-12 text-white border border-brand-gold/30 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-brand-gold/20 border border-brand-gold/40 text-brand-gold font-bold text-xs uppercase tracking-wider">
              Procurement Request
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-white">
              Looking for a Specific Industrial Component or Raw Material?
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Submit your technical specifications or Bills of Material. Our global trading desk sources factory-grade quotes, COA/MSDS validation, LC support, and landed-cost estimates.
            </p>
            <div className="space-y-2 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                <span>Direct factory price negotiations without middlemen</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                <span>Full customs documentation and HS Code compliance</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-gold shrink-0" />
                <span>End-to-end freight &amp; C&amp;F through Top On Group sister entities</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="p-6 rounded-2xl bg-white/[0.06] border border-white/15 space-y-4">
              <div className="flex flex-wrap gap-3">
                <a
                  href="tel:+8801711775280"
                  className="flex-1 min-w-[180px] flex items-center justify-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-brand-gold/20 border border-white/10 text-xs font-mono text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-brand-gold" />
                  <span>+880 1711-775280</span>
                </a>
                <a
                  href="mailto:info@toponbd.com"
                  className="flex-1 min-w-[180px] flex items-center justify-center gap-2 p-3 rounded-xl bg-white/5 hover:bg-brand-gold/20 border border-white/10 text-xs text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-brand-gold" />
                  <span>info@toponbd.com</span>
                </a>
              </div>
              <Link
                href="/contact#quote"
                className="w-full py-3.5 px-5 rounded-xl bg-brand-gold hover:bg-brand-goldLight text-[#0B2240] font-bold text-xs uppercase tracking-wider shadow-gold transition-all flex items-center justify-center gap-2"
              >
                <span>Request Sourcing Quotation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/entities/logistics-dailyshipping"
                className="p-4 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 hover:border-brand-gold/50 transition-all flex items-center justify-between gap-2 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Ship className="w-4 h-4 text-brand-gold shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Daily Shipping</div>
                    <div className="text-[11px] text-slate-300 truncate">Ocean &amp; Air Freight</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/entities/express-topexpress"
                className="p-4 rounded-2xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 hover:border-brand-gold/50 transition-all flex items-center justify-between gap-2 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Truck className="w-4 h-4 text-brand-gold shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">Top Express Limited</div>
                    <div className="text-[11px] text-slate-300 truncate">C&amp;F &amp; 64-District Fleet</div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-brand-gold shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQ Section (with matching FAQPage JSON-LD) */}
      <EntityFaqSection
        groupName="top-on-tech"
        heading="Top On-Tech — Frequently Asked Questions"
        subheading="Quick answers on industrial sourcing categories, OEM verification, LC documentation, and port-to-factory delivery."
        faqs={TOP_ON_TECH_FAQS}
      />
    </div>
  );
}
