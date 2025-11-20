"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InvoiceForm } from "./invoice-form";
import { Button } from "@/components/ui/button";
import { Invoice } from "../types";

type InvoiceModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
  onSave: (invoice: Omit<Invoice, "id">) => void;
  onDelete: (id: string) => void;
};

export function InvoiceModal({
  open,
  onOpenChange,
  invoice,
  onSave,
  onDelete,
}: InvoiceModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full  md:min-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {invoice ? "Edit Invoice" : "Create Invoice"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-full">
          <InvoiceForm
            invoice={invoice}
            onSave={(data) => {
              onSave(data);
              onOpenChange(false);
            }}
            onCancel={() => onOpenChange(false)}
          />
          {invoice && (
            <div className="absolute bottom-6 left-6">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onDelete(invoice.id);
                  onOpenChange(false);
                }}
              >
                Delete
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
