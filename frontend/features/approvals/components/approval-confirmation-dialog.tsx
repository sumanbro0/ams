"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { ApproveableTransactionReadSchema } from "@/client";

type ApprovalConfirmationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: ApproveableTransactionReadSchema | null;
  onConfirm: (remarks: string) => void;
  isLoading?: boolean;
};

export function ApprovalConfirmationDialog({
  open,
  onOpenChange,
  transaction,
  onConfirm,
  isLoading,
}: ApprovalConfirmationDialogProps) {
  const [remarks, setRemarks] = useState("");

  const handleConfirm = () => {
    onConfirm(remarks);
    setRemarks("");
  };

  const handleOpenChange = (isOpen: boolean) => {
    // Prevent closing while loading - dialog should stay open until result
    if (isLoading) return;

    if (!isOpen) {
      setRemarks("");
    }
    onOpenChange(isOpen);
  };

  if (!transaction) return null;

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-600" />
            Approve Transaction
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to approve this transaction?
          </AlertDialogDescription>
          {/* Prominent warning banner */}
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
            <div className="text-sm">
              <p className="font-semibold text-amber-600 dark:text-amber-400">
                This action cannot be undone
              </p>
              <p className="mt-1 text-muted-foreground">
                Once approved, this transaction will be marked as completed and
                cannot be modified or reversed. Please verify all details before
                proceeding.
              </p>
            </div>
          </div>
        </AlertDialogHeader>

        <div className="space-y-4 py-4">
          {/* Transaction Summary */}
          <div className="rounded-lg border bg-muted/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Type</span>
              <Badge
                variant={
                  transaction.transaction_type === "deposit"
                    ? "default"
                    : "secondary"
                }
              >
                {transaction.transaction_type}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="font-semibold">
                Rs. {Number(transaction.amount).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Account</span>
              <span className="text-sm font-medium">
                {transaction.account.name}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-sm text-muted-foreground shrink-0">
                Description
              </span>
              <span className="text-sm text-right">
                {transaction.description}
              </span>
            </div>
          </div>

          {/* Optional Remarks */}
          <div className="space-y-2">
            <Label htmlFor="approval-remarks">Remarks (optional)</Label>
            <Textarea
              id="approval-remarks"
              placeholder="Add any notes or comments..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
              disabled={isLoading}
              className="resize-none"
            />
          </div>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={isLoading}
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {isLoading ? "Approving..." : "Confirm Approval"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
