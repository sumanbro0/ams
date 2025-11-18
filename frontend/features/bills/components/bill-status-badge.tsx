import { BillStatus } from "@/client";
import { Badge } from "@/components/ui/badge";

const VARIANT_MAP: Record<
  BillStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  unpaid: "outline",
  paid: "secondary",
  overdue: "destructive",
  cancelled: "default",
};

export function BillStatusBadge({ status }: { status: BillStatus }) {
  return (
    <Badge variant={VARIANT_MAP[status]} className="capitalize">
      {status}
    </Badge>
  );
}
