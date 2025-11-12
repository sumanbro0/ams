"use client";

import type React from "react";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { ScrollArea } from "@/components/ui/scroll-area";

type Bill = {
  id: string;
  billNumber: string;
  vendorName: string;
  amount: number;
  dueDate: string;
  issueDate: string;
  status: "unpaid" | "paid" | "overdue" | "cancelled";
  notes: string;
  paymentDetails?: {
    paidDate: string;
    paymentMethod: string;
    transactionId: string;
    notes: string;
  };
};

type BillModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill: Bill | null;
  onSave: (bill: Omit<Bill, "id">) => void;
  onDelete: (id: string) => void;
};

export function BillModal({
  open,
  onOpenChange,
  bill,
  onSave,
  onDelete,
}: BillModalProps) {
  const [formData, setFormData] = useState({
    billNumber: "",
    vendorName: "",
    amount: "",
    dueDate: "",
    issueDate: new Date().toISOString().split("T")[0],
    status: "unpaid" as Bill["status"],
    notes: "",
  });

  useEffect(() => {
    if (bill) {
      setFormData({
        billNumber: bill.billNumber,
        vendorName: bill.vendorName,
        amount: bill.amount.toString(),
        dueDate: bill.dueDate,
        issueDate: bill.issueDate,
        status: bill.status,
        notes: bill.notes,
      });
    } else {
      setFormData({
        billNumber: `BILL-${Date.now().toString().slice(-6)}`,
        vendorName: "",
        amount: "",
        dueDate: "",
        issueDate: new Date().toISOString().split("T")[0],
        status: "unpaid",
        notes: "",
      });
    }
  }, [bill, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      amount: Number.parseFloat(formData.amount),
      paymentDetails: bill?.paymentDetails,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>{bill ? "Edit Bill" : "Add Bill"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea
            className="flex-1 px-6"
            style={{ maxHeight: "calc(90vh - 140px)" }}
          >
            <div className="space-y-4 pb-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="billNumber">Bill Number</Label>
                  <Input
                    id="billNumber"
                    value={formData.billNumber}
                    onChange={(e) =>
                      setFormData({ ...formData, billNumber: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vendorName">Vendor Name</Label>
                  <Input
                    id="vendorName"
                    value={formData.vendorName}
                    onChange={(e) =>
                      setFormData({ ...formData, vendorName: e.target.value })
                    }
                    placeholder="Enter vendor name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    min="0"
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
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: Bill["status"]) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="issueDate">Issue Date</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={formData.issueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, issueDate: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="Additional notes about this bill..."
                  rows={4}
                />
              </div>

              {bill?.paymentDetails && (
                <div className="rounded-lg border bg-muted/50 p-4 space-y-2">
                  <h4 className="font-semibold text-sm">Payment Details</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Paid Date:</span>{" "}
                      {new Date(
                        bill.paymentDetails.paidDate
                      ).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Method:</span>{" "}
                      {bill.paymentDetails.paymentMethod}
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">
                        Transaction ID:
                      </span>{" "}
                      {bill.paymentDetails.transactionId}
                    </div>
                    {bill.paymentDetails.notes && (
                      <div className="col-span-2">
                        <span className="text-muted-foreground">Notes:</span>{" "}
                        {bill.paymentDetails.notes}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter className="px-6 pb-6 pt-4 border-t">
            <div className="flex w-full justify-between">
              {bill && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    onDelete(bill.id);
                    onOpenChange(false);
                  }}
                >
                  Delete
                </Button>
              )}
              <div className="flex gap-2 ml-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Bill</Button>
              </div>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
