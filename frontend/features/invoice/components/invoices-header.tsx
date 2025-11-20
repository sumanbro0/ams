import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function InvoicesHeader({ onAddInvoice }: { onAddInvoice: () => void }) {
  return (
    <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-center justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Invoices
        </h1>
        <p className="text-muted-foreground">
          Manage your invoices and track payments
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onAddInvoice}>
        <Plus className="h-4 w-4" />
        New Invoice
      </Button>
    </div>
  );
}
