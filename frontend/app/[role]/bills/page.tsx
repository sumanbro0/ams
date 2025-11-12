"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, FileText, CheckCircle } from "lucide-react";
import { BillModal } from "@/features/bills/components/bills-modal";
import { MarkAsPaidModal } from "@/features/bills/components/mark-as-paid-modal";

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

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([
    {
      id: "1",
      billNumber: "BILL-001",
      vendorName: "Office Supplies Co",
      amount: 1250.0,
      dueDate: "2024-02-20",
      issueDate: "2024-01-20",
      status: "unpaid",
      notes: "Monthly office supplies",
    },
    {
      id: "2",
      billNumber: "BILL-002",
      vendorName: "Cloud Services Inc",
      amount: 499.0,
      dueDate: "2024-01-15",
      issueDate: "2024-01-01",
      status: "overdue",
      notes: "Annual hosting subscription",
    },
    {
      id: "3",
      billNumber: "BILL-003",
      vendorName: "Marketing Agency",
      amount: 3500.0,
      dueDate: "2024-01-10",
      issueDate: "2023-12-25",
      status: "paid",
      notes: "Q4 marketing campaign",
      paymentDetails: {
        paidDate: "2024-01-09",
        paymentMethod: "Bank Transfer",
        transactionId: "TXN-12345",
        notes: "Paid in full",
      },
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaidModalOpen, setIsPaidModalOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const filteredBills = bills.filter(
    (bill) =>
      bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.vendorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddBill = () => {
    setSelectedBill(null);
    setIsModalOpen(true);
  };

  const handleEditBill = (bill: Bill) => {
    setSelectedBill(bill);
    setIsModalOpen(true);
  };

  const handleSaveBill = (bill: Omit<Bill, "id">) => {
    if (selectedBill) {
      setBills(
        bills.map((b) => (b.id === selectedBill.id ? { ...bill, id: b.id } : b))
      );
    } else {
      setBills([...bills, { ...bill, id: Date.now().toString() }]);
    }
    setIsModalOpen(false);
  };

  const handleMarkAsPaid = (bill: Bill) => {
    setSelectedBill(bill);
    setIsPaidModalOpen(true);
  };

  const handleSavePayment = (paymentDetails: Bill["paymentDetails"]) => {
    if (selectedBill) {
      setBills(
        bills.map((b) =>
          b.id === selectedBill.id
            ? { ...b, status: "paid", paymentDetails }
            : b
        )
      );
    }
    setIsPaidModalOpen(false);
  };

  const handleDeleteBill = (id: string) => {
    setBills(bills.filter((b) => b.id !== id));
  };

  const getStatusBadge = (status: Bill["status"]) => {
    const colors = {
      unpaid: "bg-yellow-100 text-yellow-800",
      paid: "bg-green-100 text-green-800",
      overdue: "bg-red-100 text-red-800",
      cancelled: "bg-gray-100 text-gray-800",
    };

    return (
      <Badge className={colors[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const totalUnpaid = bills
    .filter((b) => b.status === "unpaid" || b.status === "overdue")
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bills</h1>
          <p className="text-muted-foreground">Track and manage vendor bills</p>
        </div>
        <Button onClick={handleAddBill}>
          <Plus className="mr-2 h-4 w-4" />
          New Bill
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm text-muted-foreground">Total Unpaid</p>
          <p className="mt-2 text-3xl font-bold">${totalUnpaid.toFixed(2)}</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm text-muted-foreground">Overdue Bills</p>
          <p className="mt-2 text-3xl font-bold">
            {bills.filter((b) => b.status === "overdue").length}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm text-muted-foreground">Paid This Month</p>
          <p className="mt-2 text-3xl font-bold">
            {bills.filter((b) => b.status === "paid").length}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search bills..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bill #</TableHead>
              <TableHead>Vendor</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredBills.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground"
                >
                  No bills found
                </TableCell>
              </TableRow>
            ) : (
              filteredBills.map((bill) => (
                <TableRow key={bill.id}>
                  <TableCell className="font-medium">
                    {bill.billNumber}
                  </TableCell>
                  <TableCell>{bill.vendorName}</TableCell>
                  <TableCell>
                    {new Date(bill.issueDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(bill.dueDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>${bill.amount.toFixed(2)}</TableCell>
                  <TableCell>{getStatusBadge(bill.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditBill(bill)}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                      {(bill.status === "unpaid" ||
                        bill.status === "overdue") && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsPaid(bill)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <BillModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        bill={selectedBill}
        onSave={handleSaveBill}
        onDelete={handleDeleteBill}
      />

      <MarkAsPaidModal
        open={isPaidModalOpen}
        onOpenChange={setIsPaidModalOpen}
        bill={selectedBill}
        onSave={handleSavePayment}
      />
    </>
  );
}
