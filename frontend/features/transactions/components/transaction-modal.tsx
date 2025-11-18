"use client";

import type React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type {
  AccountSelectSchema,
  TransactionReadSchema,
  TransactionWriteSchema,
} from "@/client";
import { TransactionForm } from "@/features/transactions/components/transaction-form";
import { useAccountSelectQuery } from "@/features/accounts/use-api";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: AccountSelectSchema[];
  editingTransaction: TransactionReadSchema | null;
}

export function TransactionModal({
  isOpen,
  onClose,
  editingTransaction,
}: TransactionModalProps) {
  const { data: accounts, isLoading: isSelectLoading } =
    useAccountSelectQuery();
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="w-full max-w-[90vw] sm:max-w-2xl lg:max-w-4xl xl:max-w-5xl max-h-[90vh] overflow-hidden p-0">
        <TransactionForm
          editingTransaction={editingTransaction}
          accounts={accounts ?? []}
          onCancel={onClose}
          isSelectLoading={isSelectLoading}
          isOpen={isOpen}
        />
      </DialogContent>
    </Dialog>
  );
}
