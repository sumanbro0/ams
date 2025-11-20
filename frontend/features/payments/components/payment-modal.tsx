"use client";

import { useCallback } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PaymentForm } from "@/features/payments/components/payment-form";

type PaymentModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: any;
  onSave: (payment: any) => void;
};

export function PaymentModal({
  open,
  onOpenChange,
  payment,
  onSave,
}: PaymentModalProps) {
  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {payment ? "Edit Payment" : "Record Payment"}
          </DialogTitle>
          <DialogDescription>
            {payment
              ? "Update payment details"
              : "Record a new payment transaction"}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-140px)]">
          <PaymentForm
            payment={payment}
            onSubmit={(data) => {
              onSave(data);
              onOpenChange(false);
            }}
            onCancel={handleClose}
          />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
