import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MoreVertical, Pencil, Trash2, Eye, FileText } from "lucide-react";
import { TransactionReadSchema } from "@/client";
import { usePermissionCheck } from "@/hooks/use-permissions";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  bank_transfer: "Bank",
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay",
  imepay: "IMEpay",
  connect_ips: "IPS",
  other: "Other",
};

type TransactionsTableProps = {
  transactions: TransactionReadSchema[];
  onEdit: (transaction: TransactionReadSchema) => void;
  onDelete: (transaction: TransactionReadSchema) => void;
  onPreviewReceipt: (transaction: TransactionReadSchema) => void;
};

export function TransactionsTable({
  transactions,
  onEdit,
  onPreviewReceipt,
  onDelete,
}: TransactionsTableProps) {
  const { hasPermission } = usePermissionCheck();

  const canEdit = hasPermission("transaction.change_transaction");
  const canDelete = hasPermission("transaction.delete_transaction");

  const hasTransactions = transactions.length > 0;

  return (
    <div className="rounded-xl border bg-card overflow-x-auto">
      <Table className="text-sm">
        <TableHeader>
          <TableRow>
            <TableHead className="whitespace-nowrap">Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Account</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Method</TableHead>
            <TableHead className="text-right whitespace-nowrap">
              Amount
            </TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="whitespace-nowrap">Voucher</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!hasTransactions && (
            <TableRow>
              <TableCell
                colSpan={10}
                className="py-10 text-center text-muted-foreground"
              >
                No transactions found for the selected filters.
              </TableCell>
            </TableRow>
          )}

          {transactions.map((transaction) => {
            // Transactions that are completed or failed should not be editable
            const isFinalized =
              transaction.status === "completed" ||
              transaction.status === "failed";

            return (
              <TableRow key={transaction.id}>
                <TableCell className="whitespace-nowrap">
                  {transaction.date
                    ? format(new Date(transaction.date), "MMM dd, yyyy")
                    : "-"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      transaction.transaction_type === "deposit"
                        ? "default"
                        : "secondary"
                    }
                    className="text-xs"
                  >
                    {transaction.transaction_type}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono max-w-[120px] truncate">
                  {transaction.account.name}
                </TableCell>
                <TableCell className="max-w-24 truncate">
                  {transaction.category}
                </TableCell>
                <TableCell className="max-w-[180px] truncate text-muted-foreground">
                  {transaction.description || "-"}
                </TableCell>
                <TableCell>
                  {PAYMENT_METHOD_LABELS[transaction.payment_method] ??
                    transaction.payment_method}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right font-semibold whitespace-nowrap",
                    transaction.transaction_type === "deposit"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-red-600 dark:text-red-400"
                  )}
                >
                  {transaction.transaction_type === "deposit" ? "+" : "-"}Rs.
                  {Number(transaction.amount).toLocaleString()}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      transaction.status === "pending"
                        ? "secondary"
                        : transaction.status === "completed"
                        ? "default"
                        : "destructive"
                    }
                    className="text-xs"
                  >
                    {transaction.status}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono whitespace-nowrap">
                  {transaction.voucher_number}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      {transaction.receipt && (
                        <>
                          <DropdownMenuItem
                            onClick={() => onPreviewReceipt(transaction)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View Receipt
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                        </>
                      )}
                      {isFinalized ? (
                        <>
                          <DropdownMenuItem disabled className="opacity-50">
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled className="opacity-50">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <div className="px-2 py-1.5 text-xs text-muted-foreground">
                            {transaction.status === "completed"
                              ? "Completed transactions cannot be modified"
                              : "Failed transactions cannot be modified"}
                          </div>
                        </>
                      ) : (
                        <>
                          {canEdit && (
                            <DropdownMenuItem
                              onClick={() => onEdit(transaction)}
                            >
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                          )}
                          {canDelete && (
                            <DropdownMenuItem
                              onClick={() => onDelete(transaction)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
