"use client";

import type React from "react";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BillSchema, BillUpdateSchema } from "@/client";
import { useUpdateBillMutation } from "../use-api";
import { toast } from "sonner";

type PaymentDetails = {
  paidDate: string;
  paymentMethod: string;
  transactionId: string;
  notes: string;
};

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
  const [formData, setFormData] = useState<PaymentDetails>({
    paidDate: new Date().toISOString().split("T")[0],
    paymentMethod: "",
    transactionId: "",
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateBillMutation = useUpdateBillMutation();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.paidDate) {
      newErrors.paidDate = "Payment date is required";
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = "Payment method is required";
    }

    if (!formData.transactionId.trim()) {
      newErrors.transactionId = "Transaction ID is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !bill) {
      return;
    }

    // Combine payment notes with existing bill notes
    const updatedNote = formData.notes
      ? `${bill.note || ""}\n\nPayment Details (${
          formData.paidDate
        }):\nMethod: ${formData.paymentMethod}\nTransaction ID: ${
          formData.transactionId
        }\nNotes: ${formData.notes}`.trim()
      : `${bill.note || ""}\n\nPayment Details (${
          formData.paidDate
        }):\nMethod: ${formData.paymentMethod}\nTransaction ID: ${
          formData.transactionId
        }`.trim();

    const updateData: BillUpdateSchema = {
      status: "paid",
      note: updatedNote,
    };

    updateBillMutation.mutate(
      { id: bill.id, data: updateData },
      {
        onSuccess: () => {
          onOpenChange(false);
          toast.success("Bill marked as paid successfully");
          // Reset form
          setFormData({
            paidDate: new Date().toISOString().split("T")[0],
            paymentMethod: "",
            transactionId: "",
            notes: "",
          });
          setErrors({});
        },
        onError: (error) => {
          toast.error(error.message || "Failed to mark bill as paid");
        },
      }
    );
  };

  const isLoading = updateBillMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Mark Bill as Paid</DialogTitle>
          <DialogDescription>
            Record payment details for this bill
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
                      ${bill.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Details */}
            <div className="space-y-2">
              <Label htmlFor="paidDate">
                Payment Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="paidDate"
                type="date"
                value={formData.paidDate}
                onChange={(e) =>
                  setFormData({ ...formData, paidDate: e.target.value })
                }
                className={errors.paidDate ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.paidDate && (
                <p className="text-sm text-destructive">{errors.paidDate}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentMethod">
                Payment Method <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.paymentMethod}
                onValueChange={(value) =>
                  setFormData({ ...formData, paymentMethod: value })
                }
                disabled={isLoading}
              >
                <SelectTrigger
                  id="paymentMethod"
                  className={`w-full ${
                    errors.paymentMethod ? "border-destructive" : ""
                  }`}
                >
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                  <SelectItem value="Credit Card">Credit Card</SelectItem>
                  <SelectItem value="Debit Card">Debit Card</SelectItem>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Check">Check</SelectItem>
                  <SelectItem value="PayPal">PayPal</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.paymentMethod && (
                <p className="text-sm text-destructive">
                  {errors.paymentMethod}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="transactionId">
                Transaction ID / Reference{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="transactionId"
                value={formData.transactionId}
                onChange={(e) =>
                  setFormData({ ...formData, transactionId: e.target.value })
                }
                placeholder="Enter transaction ID or reference number"
                className={errors.transactionId ? "border-destructive" : ""}
                disabled={isLoading}
              />
              {errors.transactionId && (
                <p className="text-sm text-destructive">
                  {errors.transactionId}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="paymentNotes">Notes (Optional)</Label>
              <Textarea
                id="paymentNotes"
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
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
