"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InvoiceForm } from "./invoice-form";
import type { InvoiceOutSchema } from "@/client";

type InvoiceModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: InvoiceOutSchema | null;
};

export function InvoiceModal({
  open,
  onOpenChange,
  invoice,
}: InvoiceModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full  md:min-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {invoice ? "Edit Invoice" : "Create Invoice"}
          </DialogTitle>
        </DialogHeader>

        <InvoiceForm
          invoice={invoice}
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
