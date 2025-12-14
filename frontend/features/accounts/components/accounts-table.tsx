import { useState } from "react";
import { MoreHorizontal, Pencil, Power, PowerOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { AccountTypeBadge } from "./account-type-badge";
import { cn, formatCurrency } from "@/lib/utils";
import { AccountReadSchema } from "@/client";
import { useDeleteAccountMutation, useUpdateAccountMutation } from "../use-api";
import { toast } from "sonner";
import { usePermissionCheck } from "@/hooks/use-permissions";

export type AccountsTableProps = {
  accounts: AccountReadSchema[];
  onEdit: (account: AccountReadSchema) => void;
};

export function AccountsTable({ accounts, onEdit }: AccountsTableProps) {
  const { hasPermission } = usePermissionCheck();
  const canEdit = hasPermission("account.change_account") || hasPermission("change_account");
  const canDelete = hasPermission("account.delete_account") || hasPermission("delete_account");
  const hasResults = accounts.length > 0;
  const deleteMutation = useDeleteAccountMutation();
  const updateMutation = useUpdateAccountMutation();
  const [busyAccountId, setBusyAccountId] = useState<number | null>(null);

  const handleDeleteAccount = async (id: number) => {
    setBusyAccountId(id);
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Account deleted successfully");
      },
      onError: () => {
        toast.error("Failed to delete account");
      },
      onSettled: () => {
        setBusyAccountId(null);
      },
    });
  };

  const handleToggleAccountStatus = async (account: AccountReadSchema) => {
    // Can use update mutation to toggle account status, However should create a patch handler in api, and use it here later, TODO:
    setBusyAccountId(account.id);
    updateMutation.mutate(
      {
        id: account.id,
        is_active: !account.is_active,
        name: account.name,
        number: account.number,
        account_type: account.account_type,
        category: account.category,
        opening_balance: account.opening_balance,
      },
      {
        onSuccess: () => {
          if (account.is_active) {
            toast.success("Account activated successfully");
          } else {
            toast.success("Account deactivated successfully");
          }
        },
        onError: () => {
          toast.error("Failed to toggle account status");
        },
        onSettled: () => {
          setBusyAccountId(null);
        },
      }
    );
  };
  return (
    <ScrollArea className="w-full overflow-auto">
      <div className="min-w-[720px]">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[140px] pl-4">Account Number</TableHead>
              <TableHead className="w-[140px] pr-4">Account Name</TableHead>
              <TableHead className="w-[110px]">Type</TableHead>
              <TableHead className="w-[140px]">Category</TableHead>
              <TableHead className="w-[140px] pr-4">Opening Balance</TableHead>
              <TableHead className="w-[140px] pr-4">Current Balance</TableHead>
              <TableHead className="w-[140px] pl-4">Status</TableHead>
              <TableHead className="w-[60px] pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!hasResults ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-80 text-center text-muted-foreground"
                >
                  No accounts found. Try adjusting your filters or create a new
                  account.
                </TableCell>
              </TableRow>
            ) : (
              accounts.map((account) => (
                <TableRow
                  key={account.id}
                  className={cn(
                    "text-sm",
                    busyAccountId === account.id &&
                      "pointer-events-none opacity-50"
                  )}
                >
                  <TableCell className="py-4 pl-4 font-mono text-xs text-muted-foreground">
                    <span
                      className="block max-w-[140px] truncate"
                      title={String(account.number)}
                    >
                      {account.number}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 pr-4 font-semibold text-foreground">
                    <span
                      className="block max-w-[140px] truncate"
                      title={account.name}
                    >
                      {account.name}
                    </span>
                  </TableCell>
                  <TableCell className="py-4">
                    <AccountTypeBadge type={account.account_type} />
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {account.category}
                  </TableCell>
                  <TableCell className="py-4 pr-4 font-mono">
                    <span
                      className={
                        account.opening_balance >= 0
                          ? "text-foreground"
                          : "text-destructive"
                      }
                    >
                      {formatCurrency(account.opening_balance)}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 pr-4 font-mono">
                    <span
                      className={
                        account.balance >= 0
                          ? "text-foreground"
                          : "text-destructive"
                      }
                    >
                      {formatCurrency(account.balance)}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 pl-4">
                    {account.is_active ? (
                      <div className="flex items-center gap-2 text-foreground">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">Active</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                        <span className="text-sm">Inactive</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="py-4 pr-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {canEdit && (
                          <>
                            <DropdownMenuItem onClick={() => onEdit(account)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleToggleAccountStatus(account)}
                            >
                              {account.is_active ? (
                                <>
                                  <PowerOff className="mr-2 h-4 w-4" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Power className="mr-2 h-4 w-4" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                          </>
                        )}
                        {canDelete && (
                          <>
                            {canEdit && <DropdownMenuSeparator />}
                            <DropdownMenuItem
                              onClick={() => handleDeleteAccount(account.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
