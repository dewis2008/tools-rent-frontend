"use client";

import { Drill } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { toolImageUrl } from "@/features/tools/urls";
import { cn } from "@/lib/utils";

export function ToolImage({
  className,
  imageId,
  name,
}: {
  className?: string;
  imageId?: string | null;
  name: string;
}) {
  const [failed, setFailed] = useState(!imageId);

  return (
    <div
      className={cn(
        "relative overflow-hidden border border-charcoal/20 bg-charcoal/8",
        className,
      )}
    >
      {failed ? (
        <div className="absolute inset-0 grid place-items-center text-charcoal/35">
          <Drill aria-hidden="true" className="size-7" />
          <span className="sr-only">Image unavailable</span>
        </div>
      ) : (
        <Image
          alt={`${name} rental tool`}
          className="object-cover transition-transform duration-300 group-hover/tool:scale-[1.025]"
          fill
          onError={() => setFailed(true)}
          sizes="(min-width: 1024px) 160px, 112px"
          src={toolImageUrl(imageId ?? "")}
          unoptimized
        />
      )}
    </div>
  );
}
