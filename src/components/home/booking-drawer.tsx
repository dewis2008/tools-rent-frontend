"use client";

import type { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useState } from "react";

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
  finalFocus?: DialogPrimitive.Popup.Props["finalFocus"];
}

export function BookingDrawer({
  activeTool,
  onOpenChange,
  finalFocus,
}: BookingDrawerProps) {
  const [displayedTool, setDisplayedTool] = useState<ToolItem | null>(activeTool);

  // Synchronize displayedTool immediately during render when a new tool is selected
  if (activeTool && activeTool !== displayedTool) {
    setDisplayedTool(activeTool);
  }

  const isOpen = activeTool !== null;

  const handleOpenChangeComplete = (open: boolean) => {
    if (!open) {
      setDisplayedTool(null);
    }
  };

  const toolToRender = activeTool ?? displayedTool;

  const resolvedFinalFocus =
    finalFocus ??
    (() => {
      const id = activeTool?.id ?? displayedTool?.id;
      return typeof document !== "undefined" && id
        ? document.getElementById(`rent-trigger-${id}`)
        : null;
    });

  return (
    <Sheet
      onOpenChange={(open) => onOpenChange(open)}
      onOpenChangeComplete={handleOpenChangeComplete}
      open={isOpen}
    >
      <SheetContent
        className="no-scrollbar h-full w-full overflow-y-auto border-none bg-white p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-[480px]"
        finalFocus={resolvedFinalFocus}
        side="right"
      >
        <SheetTitle className="sr-only">Your booking summary</SheetTitle>
        <SheetDescription className="sr-only">
          {toolToRender
            ? `Review rental details and book ${toolToRender.title}`
            : "Review rental details and reserve tools"}
        </SheetDescription>
        {toolToRender ? (
          <BookingWidget activeTool={toolToRender} key={toolToRender.id} />
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
