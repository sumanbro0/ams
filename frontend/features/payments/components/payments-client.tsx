"use client";

import { useMemo, useState } from "react";
import { DollarSign, FileText, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentsHeader } from "@/features/payments/components/payments-header";
import { PaymentsSummary } from "@/features/payments/components/payments-summary";
import {
  PaymentsFilters,
  PaymentsFiltersState,
} from "@/features/payments/components/payments-filters";
import {
  Payment,
  PaymentsTable,
} from "@/features/payments/components/payments-table";
import { PaymentModal } from "@/features/payments/components/payment-modal";

const DEFAULT_FILTERS: PaymentsFiltersState = {
  search: "",
  type: "all",
  method: "all",
};

const areFiltersEqual = (a: PaymentsFiltersState, b: PaymentsFiltersState) =>
  a.search === b.search && a.type === b.type && a.method === b.method;

const MOCK_PAYMENTS: Payment[] = [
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

export function PaymentsClient() {
  const [payments, setPayments] = useState<Payment[]>(MOCK_PAYMENTS);
  const [draftFilters, setDraftFilters] =
    useState<PaymentsFiltersState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<PaymentsFiltersState>(DEFAULT_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const handleFiltersChange = (patch: Partial<PaymentsFiltersState>) => {
    setDraftFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
  };

  const handleResetFilters = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
  };

  const handleAddPayment = () => {
    setEditingPayment(null);
    setIsModalOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment);
    setIsModalOpen(true);
  };

  const handleSavePayment = (paymentData: any) => {
    setPayments((current) => {
      if (editingPayment) {
        return current.map((p) =>
          p.id === editingPayment.id ? { ...p, ...paymentData } : p
        );
      }

      const nextId = (current.length + 1).toString();
      const newPayment: Payment = {
        id: nextId,
        ...paymentData,
      };
      return [...current, newPayment];
    });

    setIsModalOpen(false);
    setEditingPayment(null);
  };

  const handleDeletePayment = (payment: Payment) => {
    setPayments((current) => current.filter((p) => p.id !== payment.id));
  };

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const search = appliedFilters.search.toLowerCase();

      const matchesSearch =
        payment.customer_vendor_name.toLowerCase().includes(search) ||
        payment.reference_number.toLowerCase().includes(search) ||
        payment.invoice_id?.toLowerCase().includes(search) ||
        payment.bill_id?.toLowerCase().includes(search);

      const matchesType =
        appliedFilters.type === "all" || payment.type === appliedFilters.type;

      const matchesMethod =
        appliedFilters.method === "all" ||
        payment.payment_method === appliedFilters.method;

      return matchesSearch && matchesType && matchesMethod;
    });
  }, [payments, appliedFilters]);

  const totalPayments = useMemo(
    () => payments.reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const invoicePayments = useMemo(
    () =>
      payments
        .filter((p) => p.type === "invoice")
        .reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const billPayments = useMemo(
    () =>
      payments
        .filter((p) => p.type === "bill")
        .reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const hasChanges = !areFiltersEqual(draftFilters, appliedFilters);
  const hasAppliedFilters = !areFiltersEqual(appliedFilters, DEFAULT_FILTERS);

  return (
    <>
      <PaymentsHeader onAddPayment={handleAddPayment} />

      <PaymentsSummary
        totalPayments={totalPayments}
        invoicePayments={invoicePayments}
        billPayments={billPayments}
      />

      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <PaymentsFilters
          filters={draftFilters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          hasChanges={hasChanges}
          hasAppliedFilters={hasAppliedFilters}
        />

        <PaymentsTable
          payments={filteredPayments}
          onEdit={handleEditPayment}
          onDelete={handleDeletePayment}
        />
      </div>

      <PaymentModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        payment={editingPayment ?? undefined}
        onSave={handleSavePayment}
      />
    </>
  );
}
