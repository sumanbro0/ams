import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { usePermissionCheck } from "@/hooks/use-permissions";

export function BillsHeader({ onAddBill }: { onAddBill: () => void }) {
  const { hasPermission } = usePermissionCheck();
  const canAdd = hasPermission("billing.add_bill") || hasPermission("add_bill");

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bills</h1>
        <p className="text-muted-foreground">
          Track and manage vendor bills and payments
        </p>
      </div>
      {canAdd && (
        <Button className="w-full sm:w-auto" onClick={onAddBill}>
          <Plus className="h-4 w-4" />
          Add Bill
        </Button>
      )}
    </div>
  );
}
