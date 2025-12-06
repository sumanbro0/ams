"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import type {
  TransactionReadSchema,
  TransactionUpdateSchema,
  TransactionWriteSchema,
} from "@/client";
import { TransactionModal } from "@/features/transactions/components/transaction-modal";
import { DeleteTransactionDialog } from "@/features/transactions/components/delete-transaction-dialog";
import { ReceiptPreviewDialog } from "./receipt-preview-dialog";
import { TransactionsHeader } from "@/features/transactions/components/transactions-header";
import {
  TransactionsFilters,
  TransactionsFiltersState,
} from "@/features/transactions/components/transactions-filters";
import { TransactionsTable } from "@/features/transactions/components/transactions-table";
import { TransactionsTableSkeleton } from "@/features/transactions/components/transactions-table-skeleton";
import {
  useCreateTransaction,
  useDeleteTransaction,
  useGetTransactions,
  useUpdateTransaction,
} from "@/features/transactions/use-api";
import { useAccountSelectQuery } from "@/features/accounts/use-api";

const PAGE_SIZE = 10;

const createDefaultFilters = (): TransactionsFiltersState => ({
  search: "",
  type: "all",
  method: "all",
  dateRange: { from: undefined, to: undefined },
});

type TransactionsDataSectionProps = {
  filters: TransactionsFiltersState;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (transaction: TransactionReadSchema) => void;
  onDelete: (transaction: TransactionReadSchema) => void;
  onPreviewReceipt: (transaction: TransactionReadSchema) => void;
};

function formatDateParam(date?: Date) {
  return date ? format(date, "yyyy-MM-dd") : undefined;
}

function TransactionsDataSection({
  filters,
  page,
  onPageChange,
  onEdit,
  onDelete,
  onPreviewReceipt,
}: TransactionsDataSectionProps) {
  const queryFilters = useMemo(
    () => ({
      query: filters.search.trim() || undefined,
      transaction_type: filters.type === "all" ? undefined : filters.type,
      method: filters.method === "all" ? undefined : filters.method,
      date_from: formatDateParam(filters.dateRange.from),
      date_to: formatDateParam(filters.dateRange.to),
      page,
      page_size: PAGE_SIZE,
    }),
    [filters, page]
  );

  const { data } = useGetTransactions(queryFilters);
  const transactions = data?.items ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  return (
    <div className="space-y-4">
      <TransactionsTable
        transactions={transactions}
        onEdit={onEdit}
        onDelete={onDelete}
        onPreviewReceipt={onPreviewReceipt}
      />

      {totalCount > PAGE_SIZE && (
        <div className="flex flex-col gap-2 rounded-xl p-4 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
          <p>
            Page {page} of {totalPages} • Showing {transactions.length} of{" "}
            {totalCount} transactions
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-xs font-medium disabled:opacity-50"
              onClick={() => hasPrev && onPageChange(page - 1)}
              disabled={!hasPrev}
            >
              Previous
            </button>
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-xs font-medium disabled:opacity-50"
              onClick={() => hasNext && onPageChange(page + 1)}
              disabled={!hasNext}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function TransactionsClient() {
  // Applied filters (used for API queries)
  const [appliedFilters, setAppliedFilters] =
    useState<TransactionsFiltersState>(createDefaultFilters);

  // Local filters (used for form state before applying)
  const [localFilters, setLocalFilters] =
    useState<TransactionsFiltersState>(createDefaultFilters);

  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewReceiptDialogOpen, setIsPreviewReceiptDialogOpen] =
    useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<TransactionReadSchema | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<TransactionReadSchema | null>(null);
  const [previewingReceiptTransaction, setPreviewingReceiptTransaction] =
    useState<TransactionReadSchema | null>(null);
  const { data: accounts } = useAccountSelectQuery();
  const deleteMutation = useDeleteTransaction();

  const handleLocalFiltersChange = useCallback(
    (patch: Partial<TransactionsFiltersState>) => {
      setLocalFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters(localFilters);
    setPage(1);
  }, [localFilters]);

  const handleResetFilters = useCallback(() => {
    setLocalFilters(createDefaultFilters());
    setAppliedFilters(createDefaultFilters());
    setPage(1);
  }, []);

  const handleAddTransaction = useCallback(() => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  }, []);

  const handleEditTransaction = useCallback(
    (transaction: TransactionReadSchema) => {
      setEditingTransaction(transaction);
      setIsModalOpen(true);
    },
    []
  );

  const handleDeleteTransaction = useCallback(
    (transaction: TransactionReadSchema) => {
      setDeletingTransaction(transaction);
      setIsDeleteDialogOpen(true);
    },
    []
  );

  const handlePreviewReceipt = useCallback(
    (transaction: TransactionReadSchema) => {
      setPreviewingReceiptTransaction(transaction);
      setIsPreviewReceiptDialogOpen(true);
    },
    []
  );

  const handleConfirmDelete = useCallback(() => {
    if (!deletingTransaction) return;

    deleteMutation.mutate(
      { id: deletingTransaction.id },
      {
        onSuccess: () => {
          toast.success("Transaction deleted successfully");
          setIsDeleteDialogOpen(false);
          setDeletingTransaction(null);
        },
        onError: (error) => {
          toast.error(error.message || "Failed to delete transaction");
        },
      }
    );
  }, [deletingTransaction, deleteMutation]);

  const handleCloseDeleteDialog = useCallback(() => {
    if (!deleteMutation.isPending) {
      setIsDeleteDialogOpen(false);
      setDeletingTransaction(null);
    }
  }, [deleteMutation.isPending]);

  const handleClosePreviewReceiptDialog = useCallback(() => {
    setIsPreviewReceiptDialogOpen(false);
    setPreviewingReceiptTransaction(null);
  }, []);

  return (
    <div className="space-y-4 pt-6 md:p-8">
      <TransactionsHeader onAddTransaction={handleAddTransaction} />

      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <TransactionsFilters
          filters={localFilters}
          onLocalFiltersChange={handleLocalFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
        />

        <Suspense fallback={<TransactionsTableSkeleton />}>
          <TransactionsDataSection
            filters={appliedFilters}
            page={page}
            onPageChange={setPage}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
            onPreviewReceipt={handlePreviewReceipt}
          />
        </Suspense>
      </div>

      <ReceiptPreviewDialog
        isOpen={isPreviewReceiptDialogOpen}
        onClose={handleClosePreviewReceiptDialog}
        transaction={previewingReceiptTransaction}
      />

      <TransactionModal
        isOpen={isModalOpen}
        accounts={accounts ?? []}
        onClose={() => setIsModalOpen(false)}
        editingTransaction={editingTransaction}
      />

      <DeleteTransactionDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        transaction={deletingTransaction}
        isDeleting={deleteMutation.isPending}
      />
    </div>
  );
}
