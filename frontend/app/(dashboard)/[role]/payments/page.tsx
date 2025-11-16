"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Search,
  Plus,
  Download,
  FileText,
  Receipt,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentModal } from "@/features/payments/components/payment-modal";

type Payment = {
  id: string;
  invoice_id?: string;
  bill_id?: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number: string;
  receipt_file?: string;
  type: "invoice" | "bill";
  customer_vendor_name: string;
};

const mockPayments: Payment[] = [
  {
    id: "1",
    invoice_id: "INV-001",
    amount: 5000,
    payment_method: "Bank Transfer",
    payment_date: "2024-01-15",
    reference_number: "REF-2024-001",
    type: "invoice",
    customer_vendor_name: "Acme Corporation",
    receipt_file: "/placeholder.svg?height=100&width=100",
  },
  {
    id: "2",
    bill_id: "BILL-002",
    amount: 3500,
    payment_method: "Credit Card",
    payment_date: "2024-01-20",
    reference_number: "REF-2024-002",
    type: "bill",
    customer_vendor_name: "Office Supplies Ltd",
  },
  {
    id: "3",
    invoice_id: "INV-005",
    amount: 12000,
    payment_method: "Check",
    payment_date: "2024-01-25",
    reference_number: "REF-2024-003",
    type: "invoice",
    customer_vendor_name: "Tech Solutions Inc",
    receipt_file: "/placeholder.svg?height=100&width=100",
  },
];

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.customer_vendor_name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      payment.reference_number
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      payment.invoice_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.bill_id?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === "all" || payment.type === typeFilter;
    const matchesMethod =
      methodFilter === "all" || payment.payment_method === methodFilter;

    return matchesSearch && matchesType && matchesMethod;
  });

  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);
  const invoicePayments = payments
    .filter((p) => p.type === "invoice")
    .reduce((sum, p) => sum + p.amount, 0);
  const billPayments = payments
    .filter((p) => p.type === "bill")
    .reduce((sum, p) => sum + p.amount, 0);

  const handleAddPayment = () => {
    setEditingPayment(null);
    setIsModalOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment);
    setIsModalOpen(true);
  };

  const handleSavePayment = (paymentData: any) => {
    if (editingPayment) {
      setPayments(
        payments.map((p) =>
          p.id === editingPayment.id ? { ...p, ...paymentData } : p
        )
      );
    } else {
      const newPayment: Payment = {
        id: `${payments.length + 1}`,
        ...paymentData,
      };
      setPayments([...payments, newPayment]);
    }
    setIsModalOpen(false);
    setEditingPayment(null);
  };

  const handleDeletePayment = (id: string) => {
    setPayments(payments.filter((p) => p.id !== id));
  };

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">
            Manage payment records and receipts
          </p>
        </div>
        <Button onClick={handleAddPayment} className="w-full md:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Payments
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalPayments.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              All recorded payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Invoice Payments
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${invoicePayments.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Received from customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bill Payments</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${billPayments.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Paid to vendors</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Records</CardTitle>
          <CardDescription>
            View and manage all payment transactions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Payment Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="invoice">Invoice Payments</SelectItem>
                <SelectItem value="bill">Bill Payments</SelectItem>
              </SelectContent>
            </Select>
            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Payment Method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Credit Card">Credit Card</SelectItem>
                <SelectItem value="Check">Check</SelectItem>
                <SelectItem value="Cash">Cash</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Customer/Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center text-muted-foreground"
                    >
                      No payments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        {payment.reference_number}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            payment.type === "invoice" ? "default" : "secondary"
                          }
                        >
                          {payment.type === "invoice"
                            ? payment.invoice_id
                            : payment.bill_id}
                        </Badge>
                      </TableCell>
                      <TableCell>{payment.customer_vendor_name}</TableCell>
                      <TableCell className="font-medium">
                        ${payment.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>{payment.payment_method}</TableCell>
                      <TableCell>
                        {format(new Date(payment.payment_date), "MMM dd, yyyy")}
                      </TableCell>
                      <TableCell>
                        {payment.receipt_file ? (
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">
                            -
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditPayment(payment)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeletePayment(payment.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <PaymentModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        payment={editingPayment}
        onSave={handleSavePayment}
      />
    </>
  );
}
