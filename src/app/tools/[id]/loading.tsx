import { Skeleton } from "@/components/ui/skeleton";

export default function ToolDetailLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading tool details"
      className="min-h-screen bg-[#FDFDFD]"
    >
      <p className="sr-only" role="status">
        Loading tool details…
      </p>
      {/* Breadcrumb Skeleton */}
      <div className="border-b border-gray-200 bg-[#F8F9FA] py-3.5">
        <div className="mx-auto flex max-w-[94rem] items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>

      {/* Main Grid */}
      <div className="mx-auto max-w-[94rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            <div className="space-y-2.5">
              <Skeleton className="h-5 w-28 rounded-full" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>

            {/* Gallery Skeleton */}
            <Skeleton className="aspect-[16/10] w-full rounded-2xl" />

            {/* Specs Grid Skeleton */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>

            {/* Content Cards Skeleton */}
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-36 w-full rounded-2xl" />
          </div>

          {/* Right Column: Booking Card Skeleton */}
          <div className="lg:col-span-5 xl:col-span-4">
            <Skeleton className="h-[480px] w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
