"use client";

import { BookingWidget } from "@/components/home/booking-widget";
import type { ToolItem } from "@/components/home/tool-card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

export interface BookingDrawerProps {
  activeTool: ToolItem | null;
  onOpenChange: (open: boolean) => void;
}

export function BookingDrawer({
  activeTool,
  onOpenChange,
}: BookingDrawerProps) {
  const isOpen = activeTool !== null;

  return (
    <Sheet onOpenChange={(open) => onOpenChange(open)} open={isOpen}>
      <SheetContent
        className="h-full w-full overflow-y-auto border-l border-gray-200 bg-white p-4 sm:max-w-[450px]"
        side="right"
      >
        <SheetTitle className="sr-only">Your booking summary</SheetTitle>
        <SheetDescription className="sr-only">
          {activeTool
            ? `Review rental details and book ${activeTool.title}`
            : "Review rental details and reserve tools"}
        </SheetDescription>
        {activeTool ? (
          <BookingWidget activeTool={activeTool} key={activeTool.id} />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
