"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { DateRange } from "react-day-picker";
import type { ApproveableTransactionReadSchema } from "@/client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApprovalsHeader } from "@/features/approvals/components/approvals-header";
import {
  ApprovalsFilters,
  ApprovalsFiltersState,
} from "@/features/approvals/components/approvals-filters";
import { ApprovalsTable } from "@/features/approvals/components/approvals-table";
import { ApprovalConfirmationDialog } from "@/features/approvals/components/approval-confirmation-dialog";
import { RejectionConfirmationDialog } from "@/features/approvals/components/rejection-confirmation-dialog";
import { TransactionDetailsDialog } from "@/features/approvals/components/transaction-details-dialog";
import {
  useApprovalsPusher,
  useGetApproveableTransactionsSuspense,
  useReviewApproveableTransactionsMutations,
} from "@/features/approvals/use-api";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 10;

const DEFAULT_FILTERS: ApprovalsFiltersState = {
  search: "",
  type: "all",
  method: "all",
  dateRange: { from: undefined, to: undefined },
};

function ApprovalsTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card">
        <div className="p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

type ApprovalsDataSectionProps = {
  filters: ApprovalsFiltersState;
  page: number;
  onPageChange: (page: number) => void;
  onApprove: (transaction: ApproveableTransactionReadSchema) => void;
  onReject: (transaction: ApproveableTransactionReadSchema) => void;
  onViewDetails: (transaction: ApproveableTransactionReadSchema) => void;
};

function ApprovalsDataSection({
  filters,
  page,
  onPageChange,
  onApprove,
  onReject,
  onViewDetails,
}: ApprovalsDataSectionProps) {
  const queryFilters = useMemo(
    () => ({
      query: filters.search.trim() || undefined,
      transaction_type: filters.type === "all" ? undefined : filters.type,
      method: filters.method === "all" ? undefined : filters.method,
      date_from: filters.dateRange.from
        ? format(filters.dateRange.from, "yyyy-MM-dd")
        : undefined,
      date_to: filters.dateRange.to
        ? format(filters.dateRange.to, "yyyy-MM-dd")
        : undefined,
      page,
      page_size: PAGE_SIZE,
    }),
    [filters, page]
  );

  const { data } = useGetApproveableTransactionsSuspense(queryFilters);
  const transactions = data?.items ?? [];
  const totalCount = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasNext = page < totalPages;
  const hasPrev = page > 1;
  // Pusher hooks
  useApprovalsPusher();

  return (
    <div className="space-y-4">
      <ApprovalsTable
        transactions={transactions}
        onApprove={onApprove}
        onReject={onReject}
        onViewDetails={onViewDetails}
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

export default function ApprovalsPage() {
  // Applied filters (used for API queries)
  const [appliedFilters, setAppliedFilters] =
    useState<ApprovalsFiltersState>(DEFAULT_FILTERS);

  // Local filters (used for form state before applying)
  const [localFilters, setLocalFilters] =
    useState<ApprovalsFiltersState>(DEFAULT_FILTERS);

  // Pagination state
  const [page, setPage] = useState(1);

  // Dialog state
  const [selectedTransaction, setSelectedTransaction] =
    useState<ApproveableTransactionReadSchema | null>(null);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [isRejectionDialogOpen, setIsRejectionDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  // Mutation hook
  const reviewMutation = useReviewApproveableTransactionsMutations();

  const handleLocalFiltersChange = useCallback(
    (patch: Partial<ApprovalsFiltersState>) => {
      setLocalFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters(localFilters);
    setPage(1);
  }, [localFilters]);

  const handleResetFilters = useCallback(() => {
    setLocalFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  const handleOpenApprovalDialog = useCallback(
    (transaction: ApproveableTransactionReadSchema) => {
      setSelectedTransaction(transaction);
      setIsApprovalDialogOpen(true);
    },
    []
  );

  const handleOpenRejectionDialog = useCallback(
    (transaction: ApproveableTransactionReadSchema) => {
      setSelectedTransaction(transaction);
      setIsRejectionDialogOpen(true);
    },
    []
  );

  const handleOpenDetailsDialog = useCallback(
    (transaction: ApproveableTransactionReadSchema) => {
      setSelectedTransaction(transaction);
      setIsDetailsDialogOpen(true);
    },
    []
  );

  const handleApprove = (remarks: string) => {
    if (!selectedTransaction) return;

    reviewMutation.mutate(
      {
        id: selectedTransaction.id,
        is_approved: true,
        remarks,
      },
      {
        onSuccess: () => {
          setIsApprovalDialogOpen(false);
          setSelectedTransaction(null);
        },
      }
    );
  };

  const handleReject = (remarks: string) => {
    if (!selectedTransaction) return;

    reviewMutation.mutate(
      {
        id: selectedTransaction.id,
        is_approved: false,
        remarks,
      },
      {
        onSuccess: () => {
          setIsRejectionDialogOpen(false);
          setSelectedTransaction(null);
        },
      }
    );

    // Invalidate query to refresh the list
  };

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
      <ApprovalsHeader />

      <Card>
        <CardHeader>
          <CardTitle>Pending Transactions</CardTitle>
          <CardDescription>
            Review and approve or reject pending transactions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <ApprovalsFilters
            filters={localFilters}
            onLocalFiltersChange={handleLocalFiltersChange}
            onApplyFilters={handleApplyFilters}
            onResetFilters={handleResetFilters}
          />

          <Suspense fallback={<ApprovalsTableSkeleton />}>
            <ApprovalsDataSection
              filters={appliedFilters}
              page={page}
              onPageChange={setPage}
              onApprove={handleOpenApprovalDialog}
              onReject={handleOpenRejectionDialog}
              onViewDetails={handleOpenDetailsDialog}
            />
          </Suspense>
        </CardContent>
      </Card>

      {/* Approval Dialog */}
      <ApprovalConfirmationDialog
        open={isApprovalDialogOpen}
        onOpenChange={setIsApprovalDialogOpen}
        transaction={selectedTransaction}
        onConfirm={handleApprove}
        isLoading={reviewMutation.isPending}
      />

      {/* Rejection Dialog */}
      <RejectionConfirmationDialog
        open={isRejectionDialogOpen}
        onOpenChange={setIsRejectionDialogOpen}
        transaction={selectedTransaction}
        onConfirm={handleReject}
        isLoading={reviewMutation.isPending}
      />

      {/* Transaction Details Dialog */}
      <TransactionDetailsDialog
        open={isDetailsDialogOpen}
        onOpenChange={setIsDetailsDialogOpen}
        transaction={selectedTransaction}
      />
    </div>
  );
}
