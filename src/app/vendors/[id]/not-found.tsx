import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";

import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";

export default function VendorNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-gray-900">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16" id="main-content">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-md">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-[#F3AA18]">
            <Store className="size-7" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-gray-950">Vendor unavailable</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            This vendor is not currently available in the public marketplace.
          </p>
          <Button className="mt-6 rounded-xl bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000]" render={<Link href="/vendors" />}>
            <ArrowLeft className="size-4" />
            Browse vendors
          </Button>
        </div>
      </main>
    </div>
  );
}
