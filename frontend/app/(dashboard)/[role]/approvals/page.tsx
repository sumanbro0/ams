"use client";

import { useState } from "react";
import { ApproveRejectModal } from "@/features/transactions/components/approve-reject-modal";
import { mockTransactions, Transaction } from "@/features/approvals/data";
import { ApprovalsHeader } from "@/features/approvals/components/approvals-header";
import { ApprovalsStats } from "@/features/approvals/components/approvals-stats";
import { ApprovalsFilters } from "@/features/approvals/components/approvals-filters";
import { ApprovalsTable } from "@/features/approvals/components/approvals-table";

export default function ApprovalsPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(mockTransactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.description
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      transaction.createdBy.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === "all" || transaction.type === filterType;
    const matchesPriority =
      filterPriority === "all" || transaction.priority === filterPriority;

    return matchesSearch && matchesType && matchesPriority;
  });

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleApprove = (transactionId: string, comment: string) => {
    console.log(
      "[v0] Approved transaction:",
      transactionId,
      "Comment:",
      comment
    );
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
    setIsModalOpen(false);
  };

  const handleReject = (transactionId: string, comment: string) => {
    console.log(
      "[v0] Rejected transaction:",
      transactionId,
      "Comment:",
      comment
    );
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
    setIsModalOpen(false);
  };

  const pendingCount = transactions.length;
  const highPriorityCount = transactions.filter(
    (t) => t.priority === "High"
  ).length;

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
      <ApprovalsHeader />

      <ApprovalsStats
        pendingCount={pendingCount}
        highPriorityCount={highPriorityCount}
      />

      <ApprovalsFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterType={filterType}
        setFilterType={setFilterType}
        filterPriority={filterPriority}
        setFilterPriority={setFilterPriority}
      >
        <ApprovalsTable
          transactions={filteredTransactions}
          onViewTransaction={handleViewTransaction}
        />
      </ApprovalsFilters>

      {selectedTransaction && (
        <ApproveRejectModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          transaction={selectedTransaction}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </div>
  );
}
