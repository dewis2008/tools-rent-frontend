import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <main className="px-4 py-16 sm:px-6 lg:px-8">
      <section className="max-w-xl border border-charcoal/25 bg-bone-light p-5">
        <p className="eyebrow text-forest">Record unavailable</p>
        <h1 className="mt-2 text-2xl font-semibold">This administration record no longer exists.</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may have been deleted or you may not have access to it.</p>
        <Button className="mt-5" render={<Link href="/admin" />}>Return to overview</Button>
      </section>
    </main>
  );
}
