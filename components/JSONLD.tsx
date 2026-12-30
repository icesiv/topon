import { SITE_URL } from "@/lib/seo";

export default function JSONLD() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Top On Group",
        description:
          "Customs clearing & forwarding (C&F), international freight forwarding, import/export trading, commercial aquaculture, and corporate consultancy in Bangladesh.",
        inLanguage: "en",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Top On Group",
        legalName: "Top On Group",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.png`,
        },
        image: `${SITE_URL}/images/hero_port.jpg`,
        email: "info@toponbd.com",
        telephone: "+8801711775280",
        foundingDate: "1990",
        description:
          "Diversified, family-owned business group in Bangladesh delivering customs clearing & forwarding (C&F), international freight forwarding, general trading & industrial sourcing, commercial aquaculture, and corporate consultancy.",
        slogan: "BUILT ON TRUST",
        areaServed: [
          { "@type": "Country", name: "Bangladesh" },
          { "@type": "City", name: "Dhaka" },
          { "@type": "City", name: "Chattogram" },
          { "@type": "City", name: "Mongla" },
          { "@type": "City", name: "Benapole" },
        ],
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "House: Ka/11 (1st Floor), Matbar Bari Moasjid Road, Jagannathpur, Bashundhara, Vatara",
          addressLocality: "Dhaka",
          postalCode: "1229",
          addressCountry: "BD",
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+8801711775280",
            contactType: "customer service",
            areaServed: "BD",
            availableLanguage: ["English", "Bengali"],
            email: "info@toponbd.com",
          },
          {
            "@type": "ContactPoint",
            telephone: "+8801711775281",
            contactType: "operations",
            areaServed: "Chattogram",
            availableLanguage: ["English", "Bengali"],
            email: "info@toponbd.com",
          },
        ],
        founder: { "@id": `${SITE_URL}/#ceo` },
        sameAs: [
          "https://www.facebook.com/topongroup",
          "https://www.linkedin.com/company/top-on-group",
        ],
        subOrganization: [
          { "@id": `${SITE_URL}/#top-express` },
          { "@id": `${SITE_URL}/#daily-shipping` },
          { "@id": `${SITE_URL}/#top-on-tech` },
          { "@id": `${SITE_URL}/#top-on-agro` },
          { "@id": `${SITE_URL}/#top-on-solution` },
        ],
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#ceo`,
        name: "Md. Abdullah Al Mamun",
        alternateName: ["Abdullah Al Mamun", "Md Abdullah Al Mamun", "Mr. Md. Abdullah Al Mamun"],
        jobTitle: "Group Chief Executive Officer",
        email: "mamun@toponbd.com",
        url: `${SITE_URL}/about/about-ceo`,
        image: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/profile/profile01.jpg`,
          caption: "Md. Abdullah Al Mamun — Group Chief Executive Officer, Top On Group",
        },
        worksFor: { "@id": `${SITE_URL}/#organization` },
        nationality: { "@type": "Country", name: "Bangladesh" },
        hasCredential: [
          { "@type": "EducationalOccupationalCredential", name: "CSCM (Certified Supply Chain Manager, ISCEA, USA)" },
          { "@type": "EducationalOccupationalCredential", name: "ITP (Income Tax Practitioner, NBR Bangladesh)" },
          { "@type": "EducationalOccupationalCredential", name: "CACC (Chartered Accountancy Course Completion, ICAB)" },
          { "@type": "EducationalOccupationalCredential", name: "CEFR C1 (Advanced, IET, United Kingdom)" },
          { "@type": "EducationalOccupationalCredential", name: "BBS, MBS & LLB" },
        ],
        award: "Best Performer Award (2018) — Internal Audit & Compliance (IAC), Walton Group",
        memberOf: [
          { "@type": "Organization", name: "Chittagong Customs Clearing and Forwarding Agents Association (CCAA)" },
          { "@type": "Organization", name: "Dhaka Customs Clearing and Forwarding Agents Association (DCAA)" },
          { "@type": "Organization", name: "Bangladesh Freight Forwarders Association (BAFFA)" },
          { "@type": "Organization", name: "Bangladesh Electronics Merchants Association (BEMA)" },
          { "@type": "Organization", name: "Bangladesh Electrical Motor Pump Importers Association (BEMPIA)" },
        ],
        knowsAbout: [
          "Supply Chain Management",
          "Customs Clearing & Forwarding (C&F)",
          "Freight Forwarding & Logistics",
          "International Trading & Import",
          "Taxation, VAT & Trade Policy",
          "Compliance Audit & Corporate Governance",
        ],
        description:
          "Md. Abdullah Al Mamun is the Group Chief Executive Officer of Top On Group with 15+ years of supply chain leadership. Former Executive Director of Supply Chain Management and Head of C&F Operations at Walton Group, CSCM (USA), ITP (NBR), CACC (ICAB), BBS, MBS, and LLB.",
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#dhaka-office`,
        name: "Top On Group — Dhaka Head Office",
        url: `${SITE_URL}/contact`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        telephone: "+8801711775280",
        email: "info@toponbd.com",
        openingHours: "Sa-Th 10:00-19:00",
        address: {
          "@type": "PostalAddress",
          streetAddress:
            "House: Ka/11 (1st Floor), Matbar Bari Moasjid Road, Jagannathpur, Bashundhara, Vatara",
          addressLocality: "Dhaka",
          postalCode: "1229",
          addressCountry: "BD",
        },
      },
      {
        "@type": "LocalBusiness",
        "@id": `${SITE_URL}/#chattogram-office`,
        name: "Top On Group — Chattogram Office",
        url: `${SITE_URL}/contact`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        telephone: "+8801711775281",
        email: "info@toponbd.com",
        openingHours: "Sa-Th 10:00-19:00",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Suraiya Mansion (6th Floor), 30 Agrabad Commercial Area",
          addressLocality: "Chattogram",
          postalCode: "4100",
          addressCountry: "BD",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#top-express`,
        name: "Top Express Limited",
        description:
          "Licensed customs clearing & forwarding (C&F) and nationwide express logistics fleet evolved from Shahabuddin Enterprise (Est. 1990), covering Chittagong Port, Mongla, Benapole, and Dhaka Airport/ICD.",
        url: `${SITE_URL}/entities/express-topexpress`,
        logo: `${SITE_URL}/images/logo/tel.png`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        knowsAbout: [
          "Customs Clearing & Forwarding (C&F)",
          "Express Courier Services",
          "B2B Linehaul Transit",
          "Nationwide Logistics Fleet",
          "Bonded Transit & Project Cargo",
        ],
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#daily-shipping`,
        name: "Daily Shipping & Logistics",
        description:
          "International freight forwarding and C&F operations across ocean freight (FCL/LCL), air cargo, and multimodal inland transport with 20,000+ containers of operational experience.",
        url: `${SITE_URL}/entities/logistics-dailyshipping`,
        logo: `${SITE_URL}/images/logo/dsl.png`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        knowsAbout: [
          "International Ocean Freight (FCL/LCL)",
          "Air Cargo Freight",
          "Customs Clearing & Forwarding (C&F)",
          "Trade Compliance & Port Handling",
          "Multimodal Supply Chain Logistics",
        ],
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#top-on-tech`,
        name: "Top On-Tech",
        description:
          "Diversified import, export, and general trading house sourcing industrial machinery, OEM spares, chemicals, textile fabrics, and commercial electronics.",
        url: `${SITE_URL}/entities/trading-topontech`,
        logo: `${SITE_URL}/images/logo/topon-tech.png`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        knowsAbout: [
          "Industrial Machinery & Spares",
          "Chemical Supply & Procurement",
          "Textile Fabrics & RMG Inputs",
          "Electronics & Consumer Goods",
          "International Sourcing",
          "Global Trade Management",
        ],
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#top-on-agro`,
        name: "Top On-Agro Farm",
        description:
          "Sustainable commercial fisheries, high-density biofloc aquaculture, certified hatchery breeding, and cold-chain wholesale fish distribution in Bangladesh.",
        url: `${SITE_URL}/entities/agro-toponagro`,
        logo: `${SITE_URL}/images/logo/topon-agro.png`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        knowsAbout: [
          "Commercial Aquaculture & Fish Farming",
          "Biofloc Fish Farming",
          "Certified Hatchery & Fingerling Breeding",
          "Cold-Chain Fish Preservation & Transit",
          "Bulk Wholesale Fish Supply",
        ],
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#top-on-solution`,
        name: "Top On-Solution",
        description:
          "Corporate consultancy providing company setup, RJSC incorporation, BIDA registration, tax and VAT advisory, NBR audit liaison, and regulatory compliance in Bangladesh.",
        url: `${SITE_URL}/entities/consultancy-toponsolution`,
        logo: `${SITE_URL}/images/logo/topon-solution.png`,
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        knowsAbout: [
          "Company Formation & RJSC Incorporation",
          "BIDA & Trade License Registration",
          "Taxation & VAT Advisory",
          "Customs Regulatory Compliance",
          "Corporate Audit & Governance",
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
