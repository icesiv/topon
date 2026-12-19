import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BreadcrumbItem, buildBreadcrumbJsonLd } from "@/lib/seo";

interface EntityBreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function EntityBreadcrumb({ items }: EntityBreadcrumbProps) {
  const jsonLd = buildBreadcrumbJsonLd(items);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav
        aria-label="Breadcrumb"
        className="bg-white border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            {items.map((item, idx) => {
              const isLast = idx === items.length - 1;
              return (
                <li key={item.path} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <ChevronRight
                      className="w-3.5 h-3.5 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {isLast ? (
                    <span
                      className="font-semibold text-[#0B2240]"
                      aria-current="page"
                    >
                      {item.name}
                    </span>
                  ) : (
                    <Link
                      href={item.path}
                      className="hover:text-[#0B2240] transition-colors"
                    >
                      {item.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>
    </>
  );
}
