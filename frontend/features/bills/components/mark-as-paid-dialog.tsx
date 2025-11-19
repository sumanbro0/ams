"use client";

import type React from "react";
import { useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { BillSchema } from "@/client";
import { useMarkBillAsPaidMutation } from "../use-api";
import { toast } from "sonner";
import { useGetTransactionsList } from "@/features/transactions/use-api";
import { formatCurrency, cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";

type MarkAsPaidDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill: BillSchema | null;
};

export function MarkAsPaidDialog({
  open,
  onOpenChange,
  bill,
}: MarkAsPaidDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [comboboxOpen, setComboboxOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: transactions, isLoading: isLoadingTransactions } =
    useGetTransactionsList(debouncedSearch);
  const markAsPaidMutation = useMarkBillAsPaidMutation();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!transactionId.trim()) {
      newErrors.transaction = "Transaction is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !bill) {
      return;
    }

    markAsPaidMutation.mutate(
      {
        id: bill.id,
        data: {
          transaction: transactionId,
          note: note.trim() || null,
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          toast.success("Bill marked as paid successfully");
          // Reset form
          setTransactionId("");
          setNote("");
          setSearchQuery("");
          setErrors({});
        },
        onError: (error) => {
          toast.error(error.message || "Failed to mark bill as paid");
        },
      }
    );
  };

  const isLoading = markAsPaidMutation.isPending;

  const selectedTransaction = transactions?.find((t) => t.id === transactionId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Mark Bill as Paid</DialogTitle>
          <DialogDescription>
            Select the transaction used to pay this bill
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Bill Info */}
            {bill && (
              <div className="rounded-lg border bg-muted/50 p-4">
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bill Number:</span>
                    <span className="font-medium">{bill.bill_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vendor:</span>
                    <span className="font-medium">{bill.vendor_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-medium text-lg">
                      {formatCurrency(bill.amount ?? 0)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Transaction Combobox */}
            <div className="space-y-2">
              <Label htmlFor="transaction">
                Transaction <span className="text-destructive">*</span>
              </Label>
              <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={comboboxOpen}
                    className={cn(
                      "w-full justify-between h-12",
                      errors.transaction && "border-destructive",
                      !transactionId && "text-muted-foreground"
                    )}
                    disabled={isLoading || isLoadingTransactions}
                  >
                    {selectedTransaction ? (
                      <div className="flex flex-col items-start text-left">
                        <span className="font-medium">
                          {selectedTransaction.category}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {selectedTransaction.description}
                        </span>
                      </div>
                    ) : (
                      "Select a transaction"
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <div className="p-2 border-b">
                    <Input
                      placeholder="Search by category or description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-9"
                    />
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {isLoadingTransactions ? (
                      <div className="p-2 space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    ) : transactions && transactions.length > 0 ? (
                      <div className="p-1">
                        {transactions.map((transaction) => (
                          <button
                            key={transaction.id}
                            type="button"
                            onClick={() => {
                              setTransactionId(transaction.id);
                              setComboboxOpen(false);
                              setErrors({});
                            }}
                            className={cn(
                              "w-full flex items-start gap-2 px-2 py-2 text-left rounded-sm hover:bg-accent transition-colors",
                              transactionId === transaction.id && "bg-accent"
                            )}
                          >
                            <Check
                              className={cn(
                                "h-4 w-4 mt-0.5 shrink-0",
                                transactionId === transaction.id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            <div className="flex flex-col min-w-0 flex-1">
                              <span className="font-medium truncate">
                                {transaction.category}
                              </span>
                              <span className="text-xs text-muted-foreground truncate">
                                {transaction.description}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-sm text-muted-foreground">
                        No transactions found.
                      </div>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
              {errors.transaction && (
                <p className="text-sm text-destructive">{errors.transaction}</p>
              )}
            </div>

            {/* Note Field */}
            <div className="space-y-2">
              <Label htmlFor="note">Note (Optional)</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Additional payment details..."
                rows={3}
                disabled={isLoading}
              />
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Mark as Paid"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
