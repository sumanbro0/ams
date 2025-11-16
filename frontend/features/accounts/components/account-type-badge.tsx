import { AccountTypeChoices } from "@/client";
import { Badge } from "@/components/ui/badge";

const VARIANT_MAP: Record<
  AccountTypeChoices,
  "default" | "secondary" | "outline" | "destructive"
> = {
  ASSET: "default",
  LIABILITY: "destructive",
  INCOME: "secondary",
  EXPENSE: "outline",
};

export function AccountTypeBadge({ type }: { type: AccountTypeChoices }) {
  return (
    <Badge variant={VARIANT_MAP[type]} className="capitalize">
      {type}
    </Badge>
  );
}
