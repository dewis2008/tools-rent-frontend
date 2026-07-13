import type { ReactNode } from "react";

export function AdminDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="border border-charcoal/25 bg-bone-light">
      <h2 className="border-b border-charcoal/20 bg-charcoal px-4 py-3 text-sm font-semibold text-bone">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function AdminDefinitionList({
  items,
}: {
  items: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="grid divide-y divide-charcoal/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      {items.map(({ label, value }) => (
        <div className="p-4" key={label}>
          <dt className="eyebrow text-muted-foreground">{label}</dt>
          <dd className="mt-2 break-words text-sm font-medium">{value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
