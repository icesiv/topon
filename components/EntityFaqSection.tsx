import { ChevronDown, HelpCircle } from "lucide-react";

export interface EntityFaqItem {
  question: string;
  answer: string;
}

interface EntityFaqSectionProps {
  heading: string;
  subheading?: string;
  groupName: string;
  faqs: EntityFaqItem[];
}

export default function EntityFaqSection({
  heading,
  subheading,
  groupName,
  faqs,
}: EntityFaqSectionProps) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section
      aria-labelledby={`${groupName}-faq-heading`}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="text-center max-w-3xl mx-auto mb-8 space-y-2">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-brand-gold/15 border border-brand-gold/40 text-brand-navy font-bold text-xs uppercase tracking-wider">
          <HelpCircle className="w-3.5 h-3.5 text-brand-goldDark" aria-hidden="true" />
          <span>Frequently Asked Questions</span>
        </div>
        <h2
          id={`${groupName}-faq-heading`}
          className="text-2xl sm:text-3xl font-bold font-serif text-[#0B2240]"
        >
          {heading}
        </h2>
        {subheading && (
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {subheading}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => (
          <details
            key={idx}
            name={`${groupName}-faq`}
            className="group bg-white rounded-2xl border border-slate-200 shadow-xs open:border-brand-gold/60 open:shadow-md transition-all"
          >
            <summary className="cursor-pointer list-none px-6 py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-bold text-[#0B2240] marker:content-none [&::-webkit-details-marker]:hidden">
              <span>{faq.question}</span>
              <ChevronDown
                className="w-4 h-4 text-brand-goldDark shrink-0 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="px-6 pb-5 pt-1 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
