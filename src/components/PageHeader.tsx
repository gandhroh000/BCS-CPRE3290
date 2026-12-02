import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  backHref = "/",
  backLabel = "Back to Home",
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 space-y-3">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-neutral-700">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb.label + idx}>
            {idx > 0 && <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />}
            {crumb.href ? (
              <Link href={crumb.href} className="hover:text-primary-500 font-medium">
                {crumb.label}
              </Link>
            ) : (
              <span className="font-semibold text-neutral-900" aria-current="page">
                {crumb.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-neutral-900 hover:bg-primary-100/60 hover:border-primary-500 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {backLabel}
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">{title}</h1>
            {subtitle && <p className="text-base text-neutral-700 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </div>
  );
}
