"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, FileText, Image as ImageIcon } from "lucide-react";
import { TransactionReadSchema } from "@/client";

interface ReceiptPreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: TransactionReadSchema | null;
}

export function ReceiptPreviewDialog({
  isOpen,
  onClose,
  transaction,
}: ReceiptPreviewDialogProps) {
  if (!transaction || !transaction.receipt) return null;

  const isImage = /\.(jpeg|jpg|png|gif|webp|svg)$/i.test(transaction.receipt);

  const handleDownload = () => {
    if (transaction.receipt) {
      const link = document.createElement("a");
      link.href = transaction.receipt;
      link.download = "receipt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Receipt Preview</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={transaction.receipt}
              alt="Receipt Preview"
              className="max-h-[70vh] w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 rounded-lg border bg-muted/30 p-8 text-muted-foreground">
              <FileText className="h-12 w-12" />
              <p className="text-center">
                This file type cannot be previewed directly.
              </p>
              <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download File
              </Button>
            </div>
          )}
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
