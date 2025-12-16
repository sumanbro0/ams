"use client";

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
import {
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Eye,
  FileText,
} from "lucide-react";
import { ApproveableTransactionReadSchema, PaymentMethod } from "@/client";
import { hasPermission, usePermissionCheck } from "@/hooks/use-permissions";

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  bank_transfer: "Bank",
  esewa: "eSewa",
  khalti: "Khalti",
  fonepay: "Fonepay",
  imepay: "IMEpay",
  connect_ips: "IPS",
  other: "Other",
};

type ApprovalsTableProps = {
  transactions: ApproveableTransactionReadSchema[];
  onApprove: (transaction: ApproveableTransactionReadSchema) => void;
  onReject: (transaction: ApproveableTransactionReadSchema) => void;
  onViewDetails: (transaction: ApproveableTransactionReadSchema) => void;
  onPreviewReceipt?: (transaction: ApproveableTransactionReadSchema) => void;
};

export function ApprovalsTable({
  transactions,
  onApprove,
  onReject,
  onViewDetails,
  onPreviewReceipt,
}: ApprovalsTableProps) {
  const hasTransactions = transactions.length > 0;
  const { hasPermission } = usePermissionCheck();
  const canApproveReject =
    hasPermission("transaction.add_approvalinfo") ||
    hasPermission("transaction.change_approvalinfo");
  // Check if any transaction has approval_info (reviewed)
  const hasReviewedTransactions = transactions.some(
    (t) => t.approval_info !== null && t.approval_info !== undefined
  );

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
            {hasReviewedTransactions && (
              <TableHead className="whitespace-nowrap">Review</TableHead>
            )}
            {hasReviewedTransactions && (
              <TableHead className="whitespace-nowrap">Reviewed By</TableHead>
            )}
            <TableHead className="whitespace-nowrap">Voucher</TableHead>
            <TableHead className="whitespace-nowrap">Created By</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {!hasTransactions && (
            <TableRow>
              <TableCell
                colSpan={hasReviewedTransactions ? 13 : 11}
                className="py-10 text-center text-muted-foreground"
              >
                No pending transactions found for the selected filters.
              </TableCell>
            </TableRow>
          )}

          {transactions.map((transaction) => {
            // Determine if transaction has approval info
            const hasApprovalInfo =
              transaction.approval_info !== null &&
              transaction.approval_info !== undefined;
            const isApproved =
              hasApprovalInfo &&
              transaction.approval_info?.is_approved === true;
            const isRejected =
              hasApprovalInfo &&
              transaction.approval_info?.is_approved === false;
            // Transactions that are completed or failed should not allow approval/rejection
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
                {hasReviewedTransactions && (
                  <TableCell>
                    {isApproved ? (
                      <Badge
                        variant="default"
                        className="bg-emerald-600 text-xs"
                      >
                        Approved
                      </Badge>
                    ) : isRejected ? (
                      <Badge variant="destructive" className="text-xs">
                        Rejected
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                )}
                {hasReviewedTransactions && (
                  <TableCell>
                    {hasApprovalInfo &&
                    transaction.approval_info?.reviewed_by ? (
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {transaction.approval_info.reviewed_by.first_name}{" "}
                          {transaction.approval_info.reviewed_by.last_name}
                        </span>
                        <span className="text-xs text-muted-foreground capitalize">
                          {transaction.approval_info.reviewed_by.userprofile
                            ?.role ?? "-"}
                        </span>
                      </div>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                )}
                <TableCell className="font-mono whitespace-nowrap">
                  {transaction.voucher_number}
                </TableCell>
                <TableCell>
                  {transaction.created_by ? (
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {transaction.created_by.first_name}{" "}
                        {transaction.created_by.last_name}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {transaction.created_by.userprofile?.role ?? "-"}
                      </span>
                    </div>
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem
                        onClick={() => onViewDetails(transaction)}
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      {transaction.receipt && onPreviewReceipt && (
                        <DropdownMenuItem
                          onClick={() => onPreviewReceipt(transaction)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Receipt
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      {isFinalized || !canApproveReject ? (
                        <>
                          <DropdownMenuItem disabled className="opacity-50">
                            <CheckCircle className="mr-2 h-4 w-4 text-emerald-600" />
                            Approve
                          </DropdownMenuItem>
                          <DropdownMenuItem disabled className="opacity-50">
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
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
                          {!isApproved && (
                            <DropdownMenuItem
                              onClick={() => onApprove(transaction)}
                            >
                              <CheckCircle className="mr-2 h-4 w-4 text-emerald-600" />
                              Approve
                            </DropdownMenuItem>
                          )}
                          {!isRejected && (
                            <DropdownMenuItem
                              onClick={() => onReject(transaction)}
                              variant="destructive"
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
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
