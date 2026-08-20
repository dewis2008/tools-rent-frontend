import Link from "next/link";
import { ArrowLeft, Search, Wrench } from "lucide-react";

import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export default function ToolNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FDFDFD] text-gray-900 antialiased">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 lg:px-8" id="main-content">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-md sm:p-10">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-[#F3AA18] shadow-2xs">
            <Wrench className="size-7" />
          </div>

          <span className="mt-5 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-600">
            Tool unavailable
          </span>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
            This tool is no longer available
          </h1>

          <p className="mt-2.5 text-xs text-gray-500 leading-relaxed sm:text-sm">
            The equipment listing may have been removed, archived, or is temporarily not visible in the public catalog.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              className="h-10 rounded-xl bg-[#F3AA18] text-xs font-bold text-gray-950 shadow-xs hover:bg-[#d99000]"
              render={<Link href="/" />}
            >
              <ArrowLeft className="size-3.5" />
              {en.tool.back}
            </Button>
            <Button
              className="h-10 rounded-xl border-gray-200 text-xs font-semibold text-gray-800 hover:bg-gray-50"
              render={<Link href="/?query=" />}
              variant="outline"
            >
              <Search className="size-3.5" />
              Browse catalog
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
