import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type TransactionsHeaderProps = {
  onAddTransaction: () => void;
};

export function TransactionsHeader({
  onAddTransaction,
}: TransactionsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground">
          Monitor deposits, withdrawals, and approvals in real time.
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onAddTransaction}>
        <Plus className="h-4 w-4" />
        Record Transaction
      </Button>
    </div>
  );
}
