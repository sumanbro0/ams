"use client";

import { Suspense, memo, useCallback, useState } from "react";

import type { BillSchema } from "@/client";
import { BillsHeader } from "./bills-header";
import { BillsFilters, BillsFiltersState } from "./bills-filters";
import { BillsTable } from "./bills-table";
import { BillsSummary } from "./bills-summary";
import { useBillsPusher, useGetBillsQuery } from "../use-api";
import { BillsTableSkeleton, BillsSummarySkeleton } from "./bills-skeleton";
import { Button } from "@/components/ui/button";
import { BillModal } from "./bills-modal";
import { MarkAsPaidDialog } from "./mark-as-paid-dialog";

const DEFAULT_FILTERS: BillsFiltersState = {
  search: "",
  status: "all",
};

const areFiltersEqual = (a: BillsFiltersState, b: BillsFiltersState) =>
  a.search === b.search && a.status === b.status;

type BillsDataSectionProps = {
  filters: BillsFiltersState;
  onEditBill: (bill: BillSchema) => void;
  onMarkAsPaid: (bill: BillSchema) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

const BillsDataSection = memo(function BillsDataSection({
  filters,
  onEditBill,
  onMarkAsPaid,
  page,
  pageSize,
  onPageChange,
}: BillsDataSectionProps) {
  const { search, status } = filters;

  const { data: bills } = useGetBillsQuery(
    {
      status: status === "all" ? undefined : status,
      query: search.trim() || undefined,
    },
    page,
    pageSize
  );

  const totalCount = bills?.data?.count ?? 0;
  const totalPages = totalCount > 0 ? Math.ceil(totalCount / pageSize) : 1;
  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;
  useBillsPusher();

  return (
    <>
      <BillsTable
        bills={bills?.data?.items ?? []}
        onEdit={onEditBill}
        onMarkAsPaid={onMarkAsPaid}
      />
      {totalCount > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Page {page} of {totalPages}, Showing{" "}
            {bills?.data?.items.length ?? 0} of {totalCount} bills
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!hasPreviousPage}
              onClick={() => hasPreviousPage && onPageChange(page - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!hasNextPage}
              onClick={() => hasNextPage && onPageChange(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </>
  );
});

export function BillsClient() {
  const [draftFilters, setDraftFilters] =
    useState<BillsFiltersState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<BillsFiltersState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPaidDialogOpen, setIsPaidDialogOpen] = useState(false);
  const [editingBill, setEditingBill] = useState<BillSchema | null>(null);
  const [markingBill, setMarkingBill] = useState<BillSchema | null>(null);

  const handleFiltersChange = useCallback(
    (patch: Partial<BillsFiltersState>) => {
      setDraftFilters((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters(draftFilters);
    setPage(1);
  }, [draftFilters]);

  const handleResetFilters = useCallback(() => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    setPage(nextPage);
  }, []);

  const handleAddBill = useCallback(() => {
    setEditingBill(null);
    setIsDialogOpen(true);
  }, []);

  const handleEditBill = useCallback((bill: BillSchema) => {
    setEditingBill(bill);
    setIsDialogOpen(true);
  }, []);

  const handleMarkAsPaid = useCallback((bill: BillSchema) => {
    setMarkingBill(bill);
    setIsPaidDialogOpen(true);
  }, []);

  const hasChanges = !areFiltersEqual(draftFilters, appliedFilters);
  const hasAppliedFilters = !areFiltersEqual(appliedFilters, DEFAULT_FILTERS);

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
      <BillsHeader onAddBill={handleAddBill} />
      <Suspense fallback={<BillsSummarySkeleton />}>
        <BillsSummary />
      </Suspense>
      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <BillsFilters
          filters={draftFilters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          hasChanges={hasChanges}
          hasAppliedFilters={hasAppliedFilters}
        />

        <Suspense fallback={<BillsTableSkeleton />}>
          <BillsDataSection
            filters={appliedFilters}
            onEditBill={handleEditBill}
            onMarkAsPaid={handleMarkAsPaid}
            page={page}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </Suspense>
      </div>

      <BillModal
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        bill={editingBill}
      />

      <MarkAsPaidDialog
        open={isPaidDialogOpen}
        onOpenChange={setIsPaidDialogOpen}
        bill={markingBill}
      />
    </div>
  );
}
