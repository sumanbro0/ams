"use client";

import { memo, useCallback, useState } from "react";
import { InvoicesHeader } from "./invoices-header";
import { InvoicesFilters, InvoicesFiltersState } from "./invoices-filters";
import { InvoicesTable } from "./invoices-table";
import { InvoiceModal } from "./invoice-modal";
import { SendReminderModal } from "./send-reminder-modal";
import { Invoice } from "../types";

const DEFAULT_FILTERS: InvoicesFiltersState = {
  search: "",
  status: "all",
};

const areFiltersEqual = (a: InvoicesFiltersState, b: InvoicesFiltersState) =>
  a.search === b.search && a.status === b.status;

type InvoicesDataSectionProps = {
  invoices: Invoice[];
  filters: InvoicesFiltersState;
  onEditInvoice: (invoice: Invoice) => void;
  onSendReminder: (invoice: Invoice) => void;
};

const InvoicesDataSection = memo(function InvoicesDataSection({
  invoices,
  filters,
  onEditInvoice,
  onSendReminder,
}: InvoicesDataSectionProps) {
  const { search, status } = filters;

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      invoice.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = status === "all" || invoice.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <InvoicesTable
      invoices={filteredInvoices}
      onEdit={onEditInvoice}
      onSendReminder={onSendReminder}
    />
  );
});

export function InvoicesClient() {
  const [invoices, setInvoices] = useState<Invoice[]>([
    {
      id: "1",
      invoiceNumber: "INV-001",
      customerName: "Acme Corp",
      customerId: "CUST-001",
      amount: 5400,
      status: "sent",
      dueDate: "2024-02-15",
      issueDate: "2024-01-15",
      items: [
        {
          id: "1",
          description: "Web Development",
          quantity: 40,
          rate: 150,
          amount: 6000,
        },
      ],
      subtotal: 6000,
      taxRate: 10,
      taxAmount: 600,
      discount: 200,
      total: 6400,
      paymentTerms: "Net 30",
      notes: "Thank you for your business!",
    },
    {
      id: "2",
      invoiceNumber: "INV-002",
      customerName: "TechStart Inc",
      customerId: "CUST-002",
      amount: 3200,
      status: "overdue",
      dueDate: "2024-01-20",
      issueDate: "2024-01-05",
      items: [
        {
          id: "1",
          description: "Consulting Services",
          quantity: 20,
          rate: 175,
          amount: 3500,
        },
      ],
      subtotal: 3500,
      taxRate: 10,
      taxAmount: 350,
      discount: 150,
      total: 3700,
      paymentTerms: "Net 15",
      notes: "",
    },
  ]);

  const [draftFilters, setDraftFilters] =
    useState<InvoicesFiltersState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<InvoicesFiltersState>(DEFAULT_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const handleFiltersChange = useCallback(
    (patch: Partial<InvoicesFiltersState>) => {
      setDraftFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters(draftFilters);
  }, [draftFilters]);

  const handleResetFilters = useCallback(() => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
  }, []);

  const handleAddInvoice = useCallback(() => {
    setSelectedInvoice(null);
    setIsModalOpen(true);
  }, []);

  const handleEditInvoice = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  }, []);

  const handleSendReminder = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsReminderModalOpen(true);
  }, []);

  const handleSaveInvoice = useCallback(
    (invoice: Omit<Invoice, "id">) => {
      console.log("Invoice data submitted:", invoice);
      if (selectedInvoice) {
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === selectedInvoice.id ? { ...invoice, id: inv.id } : inv
          )
        );
      } else {
        setInvoices((prev) => [
          ...prev,
          { ...invoice, id: Date.now().toString() },
        ]);
      }
      setIsModalOpen(false);
    },
    [selectedInvoice]
  );

  const handleDeleteInvoice = useCallback((id: string) => {
    console.log("Invoice deleted:", id);
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  }, []);

  const hasChanges = !areFiltersEqual(draftFilters, appliedFilters);
  const hasAppliedFilters = !areFiltersEqual(appliedFilters, DEFAULT_FILTERS);

  return (
    <>
      <InvoicesHeader onAddInvoice={handleAddInvoice} />
      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <InvoicesFilters
          filters={draftFilters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          hasChanges={hasChanges}
          hasAppliedFilters={hasAppliedFilters}
        />

        <InvoicesDataSection
          invoices={invoices}
          filters={appliedFilters}
          onEditInvoice={handleEditInvoice}
          onSendReminder={handleSendReminder}
        />
      </div>

      <InvoiceModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        invoice={selectedInvoice}
        onSave={handleSaveInvoice}
        onDelete={handleDeleteInvoice}
      />

      <SendReminderModal
        open={isReminderModalOpen}
        onOpenChange={setIsReminderModalOpen}
        invoice={selectedInvoice}
      />
    </>
  );
}
