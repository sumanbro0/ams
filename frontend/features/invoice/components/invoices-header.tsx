import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function InvoicesHeader({ onAddInvoice }: { onAddInvoice: () => void }) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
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
