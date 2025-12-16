import { Button } from "@/components/ui/button";
import { Plus, History } from "lucide-react";
import { usePermissionCheck } from "@/hooks/use-permissions";
import Link from "next/link";

type InvoicesHeaderProps = {
  onAddInvoice: () => void;
};

export function InvoicesHeader({ onAddInvoice }: InvoicesHeaderProps) {
  const { hasPermission } = usePermissionCheck();
  const canAdd =
    hasPermission("billing.add_invoice") || hasPermission("add_invoice");

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground">
          Manage your invoices and track payments
        </p>
      </div>
      <div className="flex gap-2">
        <Link href="invoices/past" passHref>
          <Button variant="outline" className="w-full sm:w-auto">
            <History className="h-4 w-4 mr-2" />
            Past Invoices
          </Button>
        </Link>
        {canAdd && (
          <Button className="w-full sm:w-auto" onClick={onAddInvoice}>
            <Plus className="h-4 w-4" />
            New Invoice
          </Button>
        )}
      </div>
    </div>
  );
}
