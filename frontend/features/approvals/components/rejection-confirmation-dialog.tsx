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
import { AlertTriangle, XCircle } from "lucide-react";
import { ApproveableTransactionReadSchema } from "@/client";

type RejectionConfirmationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: ApproveableTransactionReadSchema | null;
  onConfirm: (remarks: string) => void;
  isLoading?: boolean;
};

export function RejectionConfirmationDialog({
  open,
  onOpenChange,
  transaction,
  onConfirm,
  isLoading,
}: RejectionConfirmationDialogProps) {
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!remarks.trim()) {
      setError("Please provide a reason for rejection");
      return;
    }
    setError("");
    onConfirm(remarks);
    setRemarks("");
  };

  const handleOpenChange = (isOpen: boolean) => {
    // Prevent closing while loading - dialog should stay open until result
    if (isLoading) return;

    if (!isOpen) {
      setRemarks("");
      setError("");
    }
    onOpenChange(isOpen);
  };

  if (!transaction) return null;

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-600" />
            Reject Transaction
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to reject this transaction?
          </AlertDialogDescription>
          {/* Prominent warning banner */}
          <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-500/50 bg-red-500/10 p-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
            <div className="text-sm">
              <p className="font-semibold text-red-600 dark:text-red-400">
                This action cannot be undone
              </p>
              <p className="mt-1 text-muted-foreground">
                Once rejected, this transaction will be marked as failed and
                cannot be modified or reversed. The submitter will be notified
                of this rejection.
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

          {/* Required Remarks */}
          <div className="space-y-2">
            <Label htmlFor="rejection-remarks">
              Reason for Rejection <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="rejection-remarks"
              placeholder="Please provide a reason for rejecting this transaction..."
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                if (e.target.value.trim()) {
                  setError("");
                }
              }}
              rows={3}
              disabled={isLoading}
              className={`resize-none ${error ? "border-red-500" : ""}`}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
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
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isLoading ? "Rejecting..." : "Confirm Rejection"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
