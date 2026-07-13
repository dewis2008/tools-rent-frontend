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
    <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow text-forest">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ?? count ? (
        <div className="flex shrink-0 items-center gap-3">
          {count ? (
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {count}
            </p>
          ) : null}
          {actions}
        </div>
      ) : null}
    </header>
  );
}
