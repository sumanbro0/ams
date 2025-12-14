"use client";

import { memo, useCallback, useState, Suspense } from "react";
import { InvoicesHeader } from "./invoices-header";
import { InvoicesFilters, InvoicesFiltersState } from "./invoices-filters";
import { InvoicesTable } from "./invoices-table";
import { InvoiceModal } from "./invoice-modal";
import { SendReminderModal } from "./send-reminder-modal";
import { MarkInvoiceAsPaidDialog } from "./mark-invoice-paid-dialog";
import { PastInvoicesModal } from "./past-invoices-modal";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import {
  useGetInvoicesSuspense,
  useDeleteInvoiceMutation,
  useChangeInvoiceStatusMutation,
  useSendReminderMutation,
  useInvoicesPusher,
} from "../use-api";
import type { InvoiceOutSchema, InvoiceStatus } from "@/client";
import { InvoiceTableSkeleton } from "./invoice-skeletion";
import { toast } from "sonner";

const DEFAULT_FILTERS: InvoicesFiltersState = {
  search: "",
  status: "all",
};

const areFiltersEqual = (a: InvoicesFiltersState, b: InvoicesFiltersState) =>
  a.search === b.search && a.status === b.status;

type InvoicesDataSectionProps = {
  filters: InvoicesFiltersState;
  onEditInvoice: (invoice: InvoiceOutSchema) => void;
  onSendReminder: (invoice: InvoiceOutSchema) => void;
  onMarkAsPaid: (invoice: InvoiceOutSchema) => void;
  onCancelInvoice: (invoice: InvoiceOutSchema) => void;
  onDeleteInvoice: (invoice: InvoiceOutSchema) => void;
};

const InvoicesDataSection = memo(function InvoicesDataSection({
  filters,
  onEditInvoice,
  onSendReminder,
  onMarkAsPaid,
  onCancelInvoice,
  onDeleteInvoice,
}: InvoicesDataSectionProps) {
  const { search, status } = filters;

  const { data: invoices } = useGetInvoicesSuspense({
    page: 1,
    page_size: 100,
    query: search.trim() || undefined,
    status: (status === "all" ? undefined : status) as
      | InvoiceStatus
      | undefined,
  });

  return (
    <InvoicesTable
      invoices={invoices?.items ?? []}
      onEdit={onEditInvoice}
      onSendReminder={onSendReminder}
      onMarkAsPaid={onMarkAsPaid}
      onCancel={onCancelInvoice}
      onDelete={onDeleteInvoice}
    />
  );
});

export function InvoicesClient() {
  const [draftFilters, setDraftFilters] =
    useState<InvoicesFiltersState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<InvoicesFiltersState>(DEFAULT_FILTERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [isMarkAsPaidOpen, setIsMarkAsPaidOpen] = useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPastInvoicesModalOpen, setIsPastInvoicesModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] =
    useState<InvoiceOutSchema | null>(null);

  const deleteMutation = useDeleteInvoiceMutation();
  const statusMutation = useChangeInvoiceStatusMutation();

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

  const handleEditInvoice = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsModalOpen(true);
  }, []);

  const handleSendReminder = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsReminderModalOpen(true);
  }, []);

  const handleMarkAsPaid = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsMarkAsPaidOpen(true);
  }, []);

  const handleCancelInvoice = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsCancelDialogOpen(true);
  }, []);

  const handleDeleteInvoice = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsDeleteDialogOpen(true);
  }, []);

  useInvoicesPusher();

  const handleConfirmCancel = useCallback(() => {
    if (selectedInvoice) {
      statusMutation.mutate(
        { id: Number(selectedInvoice.id), status: "cancelled" },
        {
          onSuccess: () => {
            toast.success("Invoice cancelled successfully");
            setIsCancelDialogOpen(false);
            setSelectedInvoice(null);
          },
          onError: (error) => {
            toast.error(error.message || "Failed to cancel invoice");
          },
        }
      );
    }
  }, [selectedInvoice, statusMutation]);

  const handleConfirmDelete = useCallback(() => {
    if (selectedInvoice) {
      deleteMutation.mutate(Number(selectedInvoice.id), {
        onSuccess: () => {
          toast.success("Invoice deleted successfully");
          setIsDeleteDialogOpen(false);
          setSelectedInvoice(null);
        },
        onError: (error) => {
          toast.error(error.message || "Failed to delete invoice");
        },
      });
    }
  }, [selectedInvoice, deleteMutation]);

  const hasChanges = !areFiltersEqual(draftFilters, appliedFilters);
  const hasAppliedFilters = !areFiltersEqual(appliedFilters, DEFAULT_FILTERS);

  const handleViewPastInvoices = useCallback(() => {
    setIsPastInvoicesModalOpen(true);
  }, []);

  const handleEditFromPastModal = useCallback((invoice: InvoiceOutSchema) => {
    setSelectedInvoice(invoice);
    setIsPastInvoicesModalOpen(false);
    setIsModalOpen(true);
  }, []);

  return (
    <div className="space-y-4 pt-6 md:p-8">
      <InvoicesHeader
        onAddInvoice={handleAddInvoice}
        onViewPastInvoices={handleViewPastInvoices}
      />
      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <InvoicesFilters
          filters={draftFilters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          hasChanges={hasChanges}
          hasAppliedFilters={hasAppliedFilters}
        />

        <Suspense fallback={<InvoiceTableSkeleton />}>
          <InvoicesDataSection
            filters={appliedFilters}
            onEditInvoice={handleEditInvoice}
            onSendReminder={handleSendReminder}
            onMarkAsPaid={handleMarkAsPaid}
            onCancelInvoice={handleCancelInvoice}
            onDeleteInvoice={handleDeleteInvoice}
          />
        </Suspense>
      </div>

      <InvoiceModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        invoice={selectedInvoice}
      />

      <SendReminderModal
        open={isReminderModalOpen}
        onOpenChange={setIsReminderModalOpen}
        invoice={selectedInvoice}
      />

      <MarkInvoiceAsPaidDialog
        open={isMarkAsPaidOpen}
        onOpenChange={setIsMarkAsPaidOpen}
        invoice={selectedInvoice}
      />

      <ConfirmationDialog
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        isLoading={statusMutation.isPending}
        title="Cancel Invoice"
        description={`Are you sure you want to cancel invoice ${selectedInvoice?.invoice_number}? This will mark the invoice as cancelled.`}
        confirmText="Cancel Invoice"
        cancelText="Go Back"
        onConfirm={handleConfirmCancel}
        variant="destructive"
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        isLoading={deleteMutation.isPending}
        title="Delete Invoice"
        description={`Are you sure you want to delete invoice ${selectedInvoice?.invoice_number}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Go Back"
        onConfirm={handleConfirmDelete}
        variant="destructive"
      />

      <PastInvoicesModal
        open={isPastInvoicesModalOpen}
        onOpenChange={setIsPastInvoicesModalOpen}
        onEditInvoice={handleEditFromPastModal}
      />
    </div>
  );
}
