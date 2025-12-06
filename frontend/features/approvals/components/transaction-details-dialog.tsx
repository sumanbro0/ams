"use client";

import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ApproveableTransactionReadSchema } from "@/client";
import { cn } from "@/lib/utils";
import { Download, FileText } from "lucide-react";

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

type TransactionDetailsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: ApproveableTransactionReadSchema | null;
};

export function TransactionDetailsDialog({
  open,
  onOpenChange,
  transaction,
}: TransactionDetailsDialogProps) {
  if (!transaction) return null;

  const hasApprovalInfo =
    transaction.approval_info !== null &&
    transaction.approval_info !== undefined;
  const isApproved =
    hasApprovalInfo && transaction.approval_info?.is_approved === true;
  const isRejected =
    hasApprovalInfo && transaction.approval_info?.is_approved === false;

  const hasReceipt = Boolean(transaction.receipt);
  const isReceiptImage =
    hasReceipt && /\.(jpeg|jpg|png|gif|webp|svg)$/i.test(transaction.receipt!);

  const handleDownloadReceipt = () => {
    if (transaction.receipt) {
      const link = document.createElement("a");
      link.href = transaction.receipt;
      link.download = "receipt";
      document.body.appendChild(link);
      link.target = "_blank";
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            Transaction Details
            <Badge
              variant={
                transaction.transaction_type === "deposit"
                  ? "default"
                  : "secondary"
              }
            >
              {transaction.transaction_type}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Voucher: {transaction.voucher_number}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Amount Section */}
          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground mb-1">Amount</p>
            <p
              className={cn(
                "text-3xl font-bold",
                transaction.transaction_type === "deposit"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-red-600 dark:text-red-400"
              )}
            >
              {transaction.transaction_type === "deposit" ? "+" : "-"} Rs.{" "}
              {Number(transaction.amount).toLocaleString()}
            </p>
          </div>

          <Separator />

          {/* Basic Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Date</p>
              <p className="font-medium">
                {transaction.date
                  ? format(new Date(transaction.date), "MMM dd, yyyy")
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Account</p>
              <p className="font-medium font-mono">
                {transaction.account.name}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Category</p>
              <p className="font-medium">{transaction.category}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Payment Method
              </p>
              <p className="font-medium capitalize">
                {PAYMENT_METHOD_LABELS[transaction.payment_method] ??
                  transaction.payment_method}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Status</p>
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
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Created By</p>
              <p className="font-medium">
                {transaction.created_by?.username ?? "-"}
              </p>
            </div>
          </div>

          {/* Description */}
          {transaction.description && (
            <>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-2">
                  Description
                </p>
                <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">
                  {transaction.description}
                </p>
              </div>
            </>
          )}

          {/* Receipt Section */}
          {hasReceipt && (
            <>
              <Separator />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-muted-foreground">Receipt</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadReceipt}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
                {isReceiptImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={transaction.receipt!}
                    alt="Receipt"
                    className="max-h-[300px] w-full object-contain rounded-lg border"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-lg border bg-muted/30 p-6 text-muted-foreground">
                    <FileText className="h-10 w-10" />
                    <p className="text-sm text-center">
                      This file type cannot be previewed directly.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Approval Info */}
          {hasApprovalInfo && (
            <>
              <Separator />
              <div className="rounded-lg border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Approval Information</h4>
                  {isApproved ? (
                    <Badge variant="default" className="bg-emerald-600">
                      Approved
                    </Badge>
                  ) : isRejected ? (
                    <Badge variant="destructive">Rejected</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Reviewed By
                    </p>
                    {transaction.approval_info?.reviewed_by ? (
                      <div>
                        <p className="font-medium">
                          {transaction.approval_info.reviewed_by.first_name}{" "}
                          {transaction.approval_info.reviewed_by.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {transaction.approval_info.reviewed_by.userprofile
                            ?.role ?? "-"}
                        </p>
                      </div>
                    ) : (
                      <p className="font-medium">-</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Reviewed At
                    </p>
                    <p className="font-medium">
                      {transaction.approval_info?.reviewed_at
                        ? format(
                            new Date(transaction.approval_info.reviewed_at),
                            "MMM dd, yyyy hh:mm a"
                          )
                        : "-"}
                    </p>
                  </div>
                </div>

                {transaction.approval_info?.remarks && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">
                      Remarks
                    </p>
                    <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">
                      {transaction.approval_info.remarks}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Timestamps */}
          <Separator />
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground mb-1">Created At</p>
              <p>
                {transaction.created_at
                  ? format(
                      new Date(transaction.created_at),
                      "MMM dd, yyyy hh:mm a"
                    )
                  : "-"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Updated At</p>
              <p>
                {transaction.updated_at
                  ? format(
                      new Date(transaction.updated_at),
                      "MMM dd, yyyy hh:mm a"
                    )
                  : "-"}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
