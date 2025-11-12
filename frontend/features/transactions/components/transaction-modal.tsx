"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CalendarIcon,
  Upload,
  X,
  FileText,
  ImageIcon,
  File,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type Transaction = {
  id: string;
  transaction_type: "income" | "expense";
  account_id: string;
  amount: number;
  payment_method: "cash" | "bank" | "credit" | "debit";
  date: Date;
  category: string;
  description: string;
  voucher_number: string;
  receipt_file?: string;
  status: "pending" | "approved" | "rejected";
};

const ACCOUNTS = [
  { id: "ACC001", name: "Cash Account - Main", type: "Cash" },
  { id: "ACC002", name: "Bank Account - Operations", type: "Bank" },
  { id: "ACC003", name: "Credit Card - Business", type: "Credit" },
  { id: "ACC004", name: "Petty Cash", type: "Cash" },
  { id: "ACC005", name: "Savings Account", type: "Bank" },
];

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction: Transaction | null;
  onSubmit: (data: Omit<Transaction, "id">) => void;
}

export function TransactionModal({
  isOpen,
  onClose,
  editingTransaction,
  onSubmit,
}: TransactionModalProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string>("");

  const [formData, setFormData] = useState({
    transaction_type:
      editingTransaction?.transaction_type ||
      ("income" as "income" | "expense"),
    account_id: editingTransaction?.account_id || "",
    amount: editingTransaction?.amount.toString() || "",
    payment_method:
      editingTransaction?.payment_method ||
      ("cash" as "cash" | "bank" | "credit" | "debit"),
    date: editingTransaction?.date || new Date(),
    category: editingTransaction?.category || "",
    description: editingTransaction?.description || "",
    voucher_number: editingTransaction?.voucher_number || "",
    receipt_file: editingTransaction?.receipt_file || "",
    status:
      editingTransaction?.status ||
      ("pending" as "pending" | "approved" | "rejected"),
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setFormData({ ...formData, receipt_file: file.name });

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview("");
      }
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFilePreview("");
    setFormData({ ...formData, receipt_file: "" });
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension || "")) {
      return <ImageIcon className="h-5 w-5" />;
    }
    if (extension === "pdf") {
      return <FileText className="h-5 w-5" />;
    }
    return <File className="h-5 w-5" />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      transaction_type: formData.transaction_type,
      account_id: formData.account_id,
      amount: Number.parseFloat(formData.amount),
      payment_method: formData.payment_method,
      date: formData.date,
      category: formData.category,
      description: formData.description,
      voucher_number: formData.voucher_number,
      receipt_file: formData.receipt_file || undefined,
      status: formData.status,
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>
            {editingTransaction ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {editingTransaction
              ? "Update the transaction details below."
              : "Fill in the transaction details below."}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-140px)] px-6">
          <form onSubmit={handleSubmit} className="space-y-4 pb-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="transaction_type">Transaction Type</Label>
                <Select
                  value={formData.transaction_type}
                  onValueChange={(value: "income" | "expense") =>
                    setFormData({ ...formData, transaction_type: value })
                  }
                >
                  <SelectTrigger id="transaction_type" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_id">Account</Label>
                <Select
                  value={formData.account_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, account_id: value })
                  }
                >
                  <SelectTrigger id="account_id" className="w-full">
                    <SelectValue placeholder="Select an account" />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNTS.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{account.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {account.id} • {account.type}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment_method">Payment Method</Label>
                <Select
                  value={formData.payment_method}
                  onValueChange={(
                    value: "cash" | "bank" | "credit" | "debit"
                  ) => setFormData({ ...formData, payment_method: value })}
                >
                  <SelectTrigger id="payment_method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank">Bank Transfer</SelectItem>
                    <SelectItem value="credit">Credit Card</SelectItem>
                    <SelectItem value="debit">Debit Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.date ? (
                        format(formData.date, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.date}
                      onSelect={(date) =>
                        setFormData({ ...formData, date: date || new Date() })
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g., Sales, Office Supplies"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Enter transaction description"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="voucher_number">Voucher Number</Label>
                <Input
                  id="voucher_number"
                  value={formData.voucher_number}
                  onChange={(e) =>
                    setFormData({ ...formData, voucher_number: e.target.value })
                  }
                  placeholder="e.g., VCH001"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: "pending" | "approved" | "rejected") =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="receipt_file">Receipt / Attachment</Label>
              <div className="space-y-3">
                {!uploadedFile && !filePreview ? (
                  <div className="border-2 border-dashed rounded-lg p-6 hover:border-primary/50 transition-colors">
                    <label
                      htmlFor="receipt_file"
                      className="flex flex-col items-center justify-center cursor-pointer space-y-2"
                    >
                      <div className="p-3 rounded-full bg-muted">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PDF, PNG, JPG, or GIF (max 10MB)
                        </p>
                      </div>
                      <input
                        id="receipt_file"
                        type="file"
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="border rounded-lg p-4 bg-muted/30">
                    <div className="flex items-start gap-3">
                      {filePreview ? (
                        <div className="shrink-0 w-16 h-16 rounded border bg-background overflow-hidden">
                          <img
                            src={filePreview || "/placeholder.svg"}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="shrink-0 w-16 h-16 rounded border bg-background flex items-center justify-center">
                          {getFileIcon(
                            uploadedFile?.name || formData.receipt_file
                          )}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {uploadedFile?.name || formData.receipt_file}
                        </p>
                        {uploadedFile && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {(uploadedFile.size / 1024).toFixed(2)} KB
                          </p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={handleRemoveFile}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="px-6 pb-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" onClick={handleSubmit}>
            {editingTransaction ? "Update" : "Add"} Transaction
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
