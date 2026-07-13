import { StatusBadge } from "@/components/ui/status-badge";

const toneByStatus: Record<string, "danger" | "good" | "neutral" | "warning"> = {
  active: "good",
  approved: "good",
  blocked: "danger",
  cancelled: "danger",
  completed: "neutral",
  failed: "danger",
  inactive: "neutral",
  paid: "good",
  pending: "warning",
  rejected: "danger",
  refund_failed: "danger",
  refund_pending: "warning",
  refunded: "neutral",
};

export function AdminStatusBadge({ status }: { status: string }) {
  return <StatusBadge tone={toneByStatus[status] ?? "neutral"}>{status.replaceAll("_", " ")}</StatusBadge>;
}
