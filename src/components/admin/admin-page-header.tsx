import type { ReactNode } from "react";

export function AdminPageHeader({
  actions,
  count,
  description,
  eyebrow = "Platform operations",
  title,
}: {
  actions?: ReactNode;
  count?: string;
  description?: string;
  eyebrow?: string;
  title: string;
}) {
  return (
    <header className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-6 sm:flex-row sm:items-end">
      <div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 ring-1 ring-amber-500/20">
            {eyebrow}
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm text-gray-600 leading-relaxed">
            {description}
          </p>
        ) : null}
      </div>
      {actions ?? count ? (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {count ? (
            <span className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-2xs">
              {count}
            </span>
          ) : null}
          {actions}
        </div>
      ) : null}
    </header>
  );
}

