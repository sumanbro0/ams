import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function BillsHeader({ onAddBill }: { onAddBill: () => void }) {
  return (
    <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-center justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Bills
        </h1>
        <p className="text-muted-foreground">
          Track and manage vendor bills and payments
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onAddBill}>
        <Plus className="h-4 w-4" />
        Add Bill
      </Button>
    </div>
  );
}
