import { Skeleton } from "@/components/ui/skeleton";

export default function ToolDetailLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading tool details"
      className="min-h-screen bg-bone"
    >
      <p className="sr-only" role="status">
        Loading tool details…
      </p>
      <div className="mx-auto max-w-[90rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
        <Skeleton className="h-4 w-28" />
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(22rem,0.75fr)] xl:gap-10">
          <Skeleton className="aspect-[16/10] w-full" />
          <section className="space-y-4">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-14 w-4/5" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-44 w-full" />
          </section>
        </div>
      </div>
    </main>
  );
}
