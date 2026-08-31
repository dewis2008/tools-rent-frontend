import { cn } from "@/lib/utils";

const statusConfig: Record<
  string,
  { bg: string; dot: string; text: string; ring: string }
> = {
  active: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-600/20",
  },
  approved: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-600/20",
  },
  paid: {
    bg: "bg-emerald-50",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "ring-emerald-600/20",
  },
  pending: {
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-700",
    ring: "ring-amber-600/20",
  },
  refund_pending: {
    bg: "bg-amber-50",
    dot: "bg-amber-500",
    text: "text-amber-700",
    ring: "ring-amber-600/20",
  },
  blocked: {
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    text: "text-rose-700",
    ring: "ring-rose-600/20",
  },
  cancelled: {
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    text: "text-rose-700",
    ring: "ring-rose-600/20",
  },
  failed: {
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    text: "text-rose-700",
    ring: "ring-rose-600/20",
  },
  refund_failed: {
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    text: "text-rose-700",
    ring: "ring-rose-600/20",
  },
  rejected: {
    bg: "bg-rose-50",
    dot: "bg-rose-500",
    text: "text-rose-700",
    ring: "ring-rose-600/20",
  },
  completed: {
    bg: "bg-gray-100",
    dot: "bg-gray-500",
    text: "text-gray-700",
    ring: "ring-gray-600/10",
  },
  inactive: {
    bg: "bg-gray-100",
    dot: "bg-gray-400",
    text: "text-gray-600",
    ring: "ring-gray-600/10",
  },
  refunded: {
    bg: "bg-gray-100",
    dot: "bg-gray-500",
    text: "text-gray-700",
    ring: "ring-gray-600/10",
  },
};

export function AdminStatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] ?? {
    bg: "bg-gray-100",
    dot: "bg-gray-400",
    text: "text-gray-700",
    ring: "ring-gray-600/10",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset",
        config.bg,
        config.text,
        config.ring
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", config.dot)} />
      {status.replaceAll("_", " ")}
    </span>
  );
}

