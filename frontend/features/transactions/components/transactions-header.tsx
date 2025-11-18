import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type TransactionsHeaderProps = {
  onAddTransaction: () => void;
};

export function TransactionsHeader({
  onAddTransaction,
}: TransactionsHeaderProps) {
  return (
    <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Transactions
        </h1>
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
