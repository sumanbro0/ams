"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Check } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useCreateTransaction, useUpdateTransaction } from "../use-api";
import { Spinner } from "@/components/ui/spinner";
import { TransactionFormProps, TransactionFormValues } from "../types";
import { TransactionDetailsFields } from "./form-fields/transaction-details-fields";
import { AmountPaymentFields } from "./form-fields/amount-payment-fields";
import { ClassificationFields } from "./form-fields/classification-fields";
import { VoucherStatusFields } from "./form-fields/voucher-status-fields";
import { ReceiptAttachmentField } from "./receipt-attachment-field";

export function TransactionForm({
  editingTransaction,
  onCancel,
  accounts,
  isSelectLoading,
  isOpen,
}: TransactionFormProps) {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();
  console.log(editingTransaction);
  const defaultValues = useMemo(
    () => ({
      transaction_type: editingTransaction?.transaction_type ?? "deposit",
      account: editingTransaction?.account?.id.toString(),
      amount: editingTransaction ? editingTransaction.amount.toString() : "",
      payment_method: editingTransaction?.payment_method ?? "cash",
      date: editingTransaction ? new Date(editingTransaction.date) : new Date(),
      category: editingTransaction?.category ?? "",
      description: editingTransaction?.description ?? "",
      voucher_number: editingTransaction?.voucher_number ?? "",
      status: editingTransaction?.status ?? "pending",
    }),
    [editingTransaction]
  ) as TransactionFormValues;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TransactionFormValues>({
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
    setUploadedFile(null);
  }, [editingTransaction, defaultValues, reset, isOpen]);

  const onFormSubmit = (data: TransactionFormValues) => {
    if (!uploadedFile && !editingTransaction?.receipt) {
      toast.error("Receipt attachment is required");
      return;
    }

    if (editingTransaction) {
      updateMutation.mutate(
        {
          id: editingTransaction.id,
          data: {
            amount: Number(data.amount),
            transaction_type: data.transaction_type,
            category: data.category,
            description: data.description,
            account: data.account,
            voucher_number: data.voucher_number,
            status: data.status,
            payment_method: data.payment_method,
            date: format(data.date, "yyyy-MM-dd"),
          },
          receipt: uploadedFile,
        },
        {
          onSuccess: () => {
            toast.success("Transaction updated successfully");
            onCancel();
          },
          onError: (error) => {
            toast.error(error.message || "Failed to update transaction");
          },
        }
      );
    } else {
      if (!uploadedFile) {
        toast.error("Receipt attachment is required");
        return;
      }

      createMutation.mutate(
        {
          data: {
            amount: Number(data.amount),
            transaction_type: data.transaction_type,
            category: data.category,
            description: data.description,
            account: data.account,
            voucher_number: data.voucher_number,
            status: data.status,
            payment_method: data.payment_method,
            date: format(data.date, "yyyy-MM-dd"),
          },
          receipt: uploadedFile,
        },
        {
          onSuccess: () => {
            toast.success("Transaction created successfully");
            onCancel();
          },
          onError: (error) => {
            toast.error(error.message || "Failed to create transaction");
          },
        }
      );
    }
  };

  const handleFileChange = (file: File | null) => {
    setUploadedFile(file);
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex h-full w-full flex-col"
    >
      <DialogHeader className="px-6 pt-6">
        <DialogTitle>
          {editingTransaction ? "Edit Transaction" : "Add Transaction"}
        </DialogTitle>
        <DialogDescription>
          {editingTransaction
            ? "Update the transaction details below."
            : "Fill in the transaction details below."}
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[calc(90vh-160px)] px-8 w-full">
        <FieldGroup className="space-y-10 py-4">
          <FieldSet>
            <FieldLegend>Transaction details</FieldLegend>
            <FieldDescription>
              Capture the core attributes for this ledger entry.
            </FieldDescription>
            <TransactionDetailsFields
              control={control}
              errors={errors}
              accounts={accounts}
              isSelectLoading={isSelectLoading}
            />
            <AmountPaymentFields control={control} errors={errors} />
          </FieldSet>

          <FieldSet>
            <FieldLegend>Classification & notes</FieldLegend>
            <FieldDescription>
              Set timing, categorization, and documentation context.
            </FieldDescription>
            <ClassificationFields control={control} errors={errors} />
            <VoucherStatusFields control={control} errors={errors} />
          </FieldSet>

          <FieldSet>
            <FieldLegend>Supporting documents</FieldLegend>
            <FieldDescription>
              Upload receipts or approvals to maintain a clean audit trail.
            </FieldDescription>
            <ReceiptAttachmentField
              onFileChange={handleFileChange}
              existingReceiptUrl={editingTransaction?.receipt ?? undefined}
            />
          </FieldSet>
        </FieldGroup>
      </ScrollArea>

      <DialogFooter className="gap-2 px-6 pb-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {createMutation.isPending || updateMutation.isPending ? (
            <Spinner />
          ) : (
            <Check />
          )}
          {editingTransaction ? "Update Transaction" : "Add Transaction"}
        </Button>
      </DialogFooter>
    </form>
  );
}
