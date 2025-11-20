import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type PaymentsHeaderProps = {
  onAddPayment: () => void;
};

export function PaymentsHeader({ onAddPayment }: PaymentsHeaderProps) {
  return (
    <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Payments
        </h1>
        <p className="text-muted-foreground">
          Manage payment records and receipts
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onAddPayment}>
        <Plus className="h-4 w-4" />
        Record Payment
      </Button>
    </div>
  );
}
