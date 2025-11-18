import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function AccountsHeader({ onAddAccount }: { onAddAccount: () => void }) {
  return (
    <div className="mb-6 flex w-full flex-col gap-4 sm:flex-row sm:items-center justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Accounts
        </h1>
        <p className="text-muted-foreground">
          Manage your chart of accounts and track financial records
        </p>
      </div>
      <Button className="w-full sm:w-auto" onClick={onAddAccount}>
        <Plus className="h-4 w-4" />
        Add Account
      </Button>
    </div>
  );
}
