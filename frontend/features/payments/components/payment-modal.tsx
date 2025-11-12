"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { CalendarIcon, Upload, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type PaymentModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: any;
  onSave: (payment: any) => void;
};

const mockInvoices = [
  {
    id: "INV-001",
    customer: "Acme Corporation",
    amount: 5000,
    status: "unpaid",
  },
  {
    id: "INV-002",
    customer: "Tech Solutions Inc",
    amount: 8500,
    status: "unpaid",
  },
  { id: "INV-003", customer: "Design Studio", amount: 3200, status: "unpaid" },
];

const mockBills = [
  {
    id: "BILL-001",
    vendor: "Office Supplies Ltd",
    amount: 1500,
    status: "unpaid",
  },
  {
    id: "BILL-002",
    vendor: "Software Vendor Inc",
    amount: 4200,
    status: "unpaid",
  },
  {
    id: "BILL-003",
    vendor: "Utilities Company",
    amount: 850,
    status: "unpaid",
  },
];

export function PaymentModal({
  open,
  onOpenChange,
  payment,
  onSave,
}: PaymentModalProps) {
  const [formData, setFormData] = useState({
    type: "invoice",
    invoice_id: "",
    bill_id: "",
    amount: "",
    payment_method: "",
    payment_date: new Date(),
    reference_number: "",
    receipt_file: null as File | null,
    customer_vendor_name: "",
  });
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  useEffect(() => {
    if (payment) {
      setFormData({
        type: payment.type || "invoice",
        invoice_id: payment.invoice_id || "",
        bill_id: payment.bill_id || "",
        amount: payment.amount?.toString() || "",
        payment_method: payment.payment_method || "",
        payment_date: payment.payment_date
          ? new Date(payment.payment_date)
          : new Date(),
        reference_number: payment.reference_number || "",
        receipt_file: null,
        customer_vendor_name: payment.customer_vendor_name || "",
      });
      setReceiptPreview(payment.receipt_file || null);
    } else {
      setFormData({
        type: "invoice",
        invoice_id: "",
        bill_id: "",
        amount: "",
        payment_method: "",
        payment_date: new Date(),
        reference_number: "",
        receipt_file: null,
        customer_vendor_name: "",
      });
      setReceiptPreview(null);
    }
  }, [payment, open]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, receipt_file: file });

      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveFile = () => {
    setFormData({ ...formData, receipt_file: null });
    setReceiptPreview(null);
  };

  const handleInvoiceBillChange = (value: string) => {
    if (formData.type === "invoice") {
      const invoice = mockInvoices.find((inv) => inv.id === value);
      setFormData({
        ...formData,
        invoice_id: value,
        bill_id: "",
        amount: invoice?.amount.toString() || "",
        customer_vendor_name: invoice?.customer || "",
      });
    } else {
      const bill = mockBills.find((b) => b.id === value);
      setFormData({
        ...formData,
        bill_id: value,
        invoice_id: "",
        amount: bill?.amount.toString() || "",
        customer_vendor_name: bill?.vendor || "",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      payment_date: format(formData.payment_date, "yyyy-MM-dd"),
      amount: Number.parseFloat(formData.amount),
      receipt_file: receiptPreview,
    });
  };

  const isImage = (file: File | null) => {
    return file?.type.startsWith("image/");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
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

        <ScrollArea className="max-h-[calc(90vh-180px)] px-6">
          <form onSubmit={handleSubmit} className="space-y-4 pb-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Payment Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      type: value,
                      invoice_id: "",
                      bill_id: "",
                      amount: "",
                      customer_vendor_name: "",
                    })
                  }
                >
                  <SelectTrigger id="type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="invoice">Invoice Payment</SelectItem>
                    <SelectItem value="bill">Bill Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoice-bill">
                  {formData.type === "invoice"
                    ? "Select Invoice"
                    : "Select Bill"}
                </Label>
                <Select
                  value={
                    formData.type === "invoice"
                      ? formData.invoice_id
                      : formData.bill_id
                  }
                  onValueChange={handleInvoiceBillChange}
                >
                  <SelectTrigger id="invoice-bill" className="w-full">
                    <SelectValue
                      placeholder={
                        formData.type === "invoice"
                          ? "Choose invoice"
                          : "Choose bill"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.type === "invoice"
                      ? mockInvoices.map((invoice) => (
                          <SelectItem key={invoice.id} value={invoice.id}>
                            {invoice.id} - {invoice.customer} (${invoice.amount}
                            )
                          </SelectItem>
                        ))
                      : mockBills.map((bill) => (
                          <SelectItem key={bill.id} value={bill.id}>
                            {bill.id} - {bill.vendor} (${bill.amount})
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method</Label>
                <Select
                  value={formData.payment_method}
                  onValueChange={(value) =>
                    setFormData({ ...formData, payment_method: value })
                  }
                >
                  <SelectTrigger id="payment_method" className="w-full">
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="Credit Card">Credit Card</SelectItem>
                    <SelectItem value="Check">Check</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="PayPal">PayPal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="payment_date">Payment Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="payment_date"
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.payment_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.payment_date
                        ? format(formData.payment_date, "PPP")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.payment_date}
                      onSelect={(date) =>
                        date && setFormData({ ...formData, payment_date: date })
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reference_number">Reference Number</Label>
                <Input
                  id="reference_number"
                  placeholder="REF-2024-001"
                  value={formData.reference_number}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      reference_number: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="receipt">Receipt Upload</Label>
              {receiptPreview ? (
                <div className="relative rounded-lg border border-border bg-muted/50 p-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 h-8 w-8"
                    onClick={handleRemoveFile}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <div className="flex items-start gap-4">
                    {formData.receipt_file && isImage(formData.receipt_file) ? (
                      <div className="relative h-24 w-24 overflow-hidden rounded-md border border-border">
                        <img
                          src={receiptPreview || "/placeholder.svg"}
                          alt="Receipt preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-md border border-border bg-background">
                        <FileText className="h-10 w-10 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {formData.receipt_file?.name || "receipt.jpg"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formData.receipt_file?.size
                          ? `${(formData.receipt_file.size / 1024).toFixed(
                              1
                            )} KB`
                          : "File uploaded"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <Input
                    id="receipt"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Label
                    htmlFor="receipt"
                    className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/50 transition-colors hover:bg-muted"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <div className="text-center">
                      <p className="text-sm font-medium">
                        Click to upload receipt
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PDF or Image up to 10MB
                      </p>
                    </div>
                  </Label>
                </div>
              )}
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="px-6 pb-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {payment ? "Update Payment" : "Record Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
