"use client";

import { Suspense, memo, useCallback, useState } from "react";
import { AccountDialog } from "@/features/accounts/components/account-dialog";
import type { AccountReadSchema } from "@/client";
import { AccountsHeader } from "./accounts-header";
import { AccountsFilters, AccountsFiltersState } from "./accounts-filters";
import { AccountsTable } from "./accounts-table";
import { AccountsSummary } from "./accounts-summary";
import { useAccountsPusher, useGetAccountsQuery } from "../use-api";
import { AccountsTableSkeleton } from "./accounts-skeleton";
import { Button } from "@/components/ui/button";
import AccountsSummarySkeleton from "./account-summary-sk";

const DEFAULT_FILTERS: AccountsFiltersState = {
  search: "",
  type: "all",
  status: "all",
};

const areFiltersEqual = (a: AccountsFiltersState, b: AccountsFiltersState) =>
  a.search === b.search && a.type === b.type && a.status === b.status;

type AccountsDataSectionProps = {
  filters: AccountsFiltersState;
  onEditAccount: (account: AccountReadSchema) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

const AccountsDataSection = memo(function AccountsDataSection({
  filters,
  onEditAccount,
  page,
  pageSize,
  onPageChange,
}: AccountsDataSectionProps) {
  const { search, type, status } = filters;

  const { data: accounts } = useGetAccountsQuery({
    account_type: type === "all" ? undefined : type,
    is_active:
      status === "active" ? true : status === "inactive" ? false : undefined,
    search: search.trim() || undefined,
    page,
    page_size: pageSize,
  });

  const totalCount = accounts?.count ?? 0;
  const totalPages = totalCount > 0 ? Math.ceil(totalCount / pageSize) : 1;
  const hasPreviousPage = page > 1;
  const hasNextPage = page < totalPages;
  useAccountsPusher();

  return (
    <>
      <AccountsTable accounts={accounts?.items ?? []} onEdit={onEditAccount} />
      {totalCount > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Page {page} of {totalPages}, Showing {accounts?.items.length ?? 0}{" "}
            of {totalCount} accounts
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

export function AccountsClient() {
  const [draftFilters, setDraftFilters] =
    useState<AccountsFiltersState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<AccountsFiltersState>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] =
    useState<AccountReadSchema | null>(null);

  const handleFiltersChange = useCallback(
    (patch: Partial<AccountsFiltersState>) => {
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

  const handleAddAccount = useCallback(() => {
    setEditingAccount(null);
    setIsDialogOpen(true);
  }, []);

  const handleEditAccount = useCallback((account: AccountReadSchema) => {
    setEditingAccount(account);
    setIsDialogOpen(true);
    console.log("Editing account:", account);
  }, []);

  const hasChanges = !areFiltersEqual(draftFilters, appliedFilters);
  const hasAppliedFilters = !areFiltersEqual(appliedFilters, DEFAULT_FILTERS);

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
      <AccountsHeader onAddAccount={handleAddAccount} />

      <div className="space-y-6 rounded-xl border bg-card p-6 shadow-sm">
        <AccountsFilters
          filters={draftFilters}
          onFiltersChange={handleFiltersChange}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
          hasChanges={hasChanges}
          hasAppliedFilters={hasAppliedFilters}
        />

        <Suspense fallback={<AccountsTableSkeleton />}>
          <AccountsDataSection
            filters={appliedFilters}
            onEditAccount={handleEditAccount}
            page={page}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </Suspense>
      </div>

      <Suspense fallback={<AccountsSummarySkeleton />}>
        <AccountsSummary />
      </Suspense>

      <AccountDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        account={editingAccount}
      />
    </div>
  );
}
