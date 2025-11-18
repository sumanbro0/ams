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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MoreVertical, Pencil, Trash2, Eye } from "lucide-react";
import { TransactionReadSchema } from "@/client";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "Cash",
  bank_transfer: "Bank Transfer",
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay",
  imepay: "IMEpay",
  connect_ips: "Connect IPS",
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
  const hasTransactions = transactions.length > 0;

  return (
    <div className="rounded-xl border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Account</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Method</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Voucher</TableHead>
            <TableHead>Receipt</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!hasTransactions && (
            <TableRow>
              <TableCell
                colSpan={11}
                className="py-10 text-center text-muted-foreground"
              >
                No transactions found for the selected filters.
              </TableCell>
            </TableRow>
          )}

          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell>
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
                >
                  {transaction.transaction_type}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {transaction.account.name}
              </TableCell>
              <TableCell>{transaction.category}</TableCell>
              <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">
                {transaction.description}
              </TableCell>
              <TableCell className="capitalize">
                {PAYMENT_METHOD_LABELS[transaction.payment_method] ??
                  transaction.payment_method}
              </TableCell>
              <TableCell
                className={cn(
                  "text-right font-semibold",
                  transaction.transaction_type === "deposit"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                )}
              >
                {transaction.transaction_type === "deposit" ? "+" : "-"} Rs.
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
                >
                  {transaction.status}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-sm">
                {transaction.voucher_number}
              </TableCell>
              <TableCell>
                {transaction.receipt ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPreviewReceipt(transaction)}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(transaction)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(transaction)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
