import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { usePermissionCheck } from "@/hooks/use-permissions";

export function AccountsHeader({ onAddAccount }: { onAddAccount: () => void }) {
  const { hasPermission } = usePermissionCheck();
  const canAdd = hasPermission("account.add_account") || hasPermission("add_account");

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
        <p className="text-muted-foreground">
          Manage your chart of accounts and track financial records
        </p>
      </div>
      {canAdd && (
        <Button className="w-full sm:w-auto" onClick={onAddAccount}>
          <Plus className="h-4 w-4" />
          Add Account
        </Button>
      )}
    </div>
  );
}
