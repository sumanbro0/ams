import { Badge } from "@/components/ui/badge";

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

const VARIANT_MAP: Record<
  InvoiceStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  draft: "outline",
  sent: "default",
  paid: "secondary",
  overdue: "destructive",
  cancelled: "default",
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge variant={VARIANT_MAP[status]} className="capitalize">
      {status}
    </Badge>
  );
}
