"use client";

import type React from "react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon, Upload, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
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

type PaymentType = "invoice" | "bill";

export type PaymentFormValues = {
  type: PaymentType;
  invoice_id: string;
  bill_id: string;
  amount: string;
  payment_method: string;
  payment_date: Date;
  reference_number: string;
  customer_vendor_name: string;
  receipt_file: File | null;
};

type PaymentFormProps = {
  payment?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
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

export function PaymentForm({ payment, onSubmit, onCancel }: PaymentFormProps) {
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    register,
    formState: { isSubmitting },
  } = useForm<PaymentFormValues>({
    defaultValues: {
      type: "invoice",
      invoice_id: "",
      bill_id: "",
      amount: "",
      payment_method: "",
      payment_date: new Date(),
      reference_number: "",
      customer_vendor_name: "",
      receipt_file: null,
    },
  });

  const type = watch("type");
  const receiptFile = watch("receipt_file");

  useEffect(() => {
    if (payment) {
      reset({
        type: payment.type ?? "invoice",
        invoice_id: payment.invoice_id ?? "",
        bill_id: payment.bill_id ?? "",
        amount:
          typeof payment.amount === "number"
            ? payment.amount.toString()
            : payment.amount ?? "",
        payment_method: payment.payment_method ?? "",
        payment_date: payment.payment_date
          ? new Date(payment.payment_date)
          : new Date(),
        reference_number: payment.reference_number ?? "",
        customer_vendor_name: payment.customer_vendor_name ?? "",
        receipt_file: null,
      });
      setReceiptPreview(payment.receipt_file ?? null);
    } else {
      reset({
        type: "invoice",
        invoice_id: "",
        bill_id: "",
        amount: "",
        payment_method: "",
        payment_date: new Date(),
        reference_number: "",
        customer_vendor_name: "",
        receipt_file: null,
      });
      setReceiptPreview(null);
    }
  }, [payment, reset]);

  const handleInvoiceBillChange = (value: string) => {
    if (type === "invoice") {
      const invoice = mockInvoices.find((inv) => inv.id === value);
      setValue("invoice_id", value);
      setValue("bill_id", "");
      setValue("amount", invoice ? invoice.amount.toString() : "");
      setValue("customer_vendor_name", invoice?.customer ?? "");
    } else {
      const bill = mockBills.find((b) => b.id === value);
      setValue("bill_id", value);
      setValue("invoice_id", "");
      setValue("amount", bill ? bill.amount.toString() : "");
      setValue("customer_vendor_name", bill?.vendor ?? "");
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setValue("receipt_file", file);

    if (!file) {
      setReceiptPreview(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setReceiptPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setValue("receipt_file", null);
    setReceiptPreview(null);
  };

  const isImage = (file: File | null) => {
    return file?.type.startsWith("image/") ?? false;
  };

  const onFormSubmit = (values: PaymentFormValues) => {
    const payload = {
      ...values,
      payment_date: format(values.payment_date, "yyyy-MM-dd"),
      amount: Number.parseFloat(values.amount),
      receipt_file: receiptPreview,
    };

    if (payload.type === "invoice") {
      payload.bill_id = "";
    } else {
      payload.invoice_id = "";
    }

    onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex h-full flex-col"
    >
      <ScrollArea
        className="flex-1 px-6"
        style={{ maxHeight: "calc(90vh - 160px)" }}
      >
        <div className="space-y-4 pb-6 pt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="type">Payment Type</Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value: PaymentType) => {
                      field.onChange(value);
                      setValue("invoice_id", "");
                      setValue("bill_id", "");
                      setValue("amount", "");
                      setValue("customer_vendor_name", "");
                    }}
                  >
                    <SelectTrigger id="type" className="w-full">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="invoice">Invoice Payment</SelectItem>
                      <SelectItem value="bill">Bill Payment</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="invoice-bill">
                {type === "invoice" ? "Select Invoice" : "Select Bill"}
              </Label>
              <Select
                value={
                  type === "invoice" ? watch("invoice_id") : watch("bill_id")
                }
                onValueChange={handleInvoiceBillChange}
              >
                <SelectTrigger id="invoice-bill" className="w-full">
                  <SelectValue
                    placeholder={
                      type === "invoice" ? "Choose invoice" : "Choose bill"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {type === "invoice"
                    ? mockInvoices.map((invoice) => (
                        <SelectItem key={invoice.id} value={invoice.id}>
                          {invoice.id} - {invoice.customer} (${invoice.amount})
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
                {...register("amount", { required: true })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Payment Method</Label>
              <Controller
                control={control}
                name="payment_method"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="payment_method" className="w-full">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bank Transfer">
                        Bank Transfer
                      </SelectItem>
                      <SelectItem value="Credit Card">Credit Card</SelectItem>
                      <SelectItem value="Check">Check</SelectItem>
                      <SelectItem value="Cash">Cash</SelectItem>
                      <SelectItem value="PayPal">PayPal</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="payment_date">Payment Date</Label>
              <Controller
                control={control}
                name="payment_date"
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="payment_date"
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value
                          ? format(field.value, "PPP")
                          : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={(date) => date && field.onChange(date)}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="reference_number">Reference Number</Label>
              <Input
                id="reference_number"
                placeholder="REF-2024-001"
                {...register("reference_number", { required: true })}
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
                  {receiptFile && isImage(receiptFile) ? (
                    <div className="relative h-24 w-24 overflow-hidden rounded-md border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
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
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {receiptFile?.name || "receipt.jpg"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {receiptFile?.size
                        ? `${(receiptFile.size / 1024).toFixed(1)} KB`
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
        </div>
      </ScrollArea>

      <div className="flex w-full items-center justify-end gap-2 border-t px-6 pb-6 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {payment ? "Update Payment" : "Record Payment"}
        </Button>
      </div>
    </form>
  );
}
