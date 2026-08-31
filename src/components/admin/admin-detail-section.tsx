import type { ReactNode } from "react";

export function AdminDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
      <h2 className="border-b border-gray-100 bg-gray-50/60 px-5 py-3.5 text-sm font-bold text-gray-950 tracking-tight">
        {title}
      </h2>
      <div className="text-gray-700">{children}</div>
    </section>
  );
}

export function AdminDefinitionList({
  items,
}: {
  items: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="grid divide-y divide-gray-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      {items.map(({ label, value }) => (
        <div className="p-4 sm:p-5 transition-colors hover:bg-gray-50/30" key={label}>
          <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            {label}
          </dt>
          <dd className="mt-1.5 break-words text-sm font-semibold text-gray-900">
            {value ?? "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

