"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import type { AccountSelectSchema } from "@/client";
import { TransactionFormValues } from "../../types";
import {
  PAYMENT_METHOD_OPTIONS,
  TRANSACTION_TYPE_OPTIONS,
} from "../../constants";

interface TransactionDetailsFieldsProps {
  control: Control<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
  accounts: AccountSelectSchema[];
  isSelectLoading: boolean;
}

export function TransactionDetailsFields({
  control,
  errors,
  accounts,
  isSelectLoading,
}: TransactionDetailsFieldsProps) {
  const accountOptions = accounts.map((account) => ({
    label: account.name,
    value: String(account.id),
  }));

  const accountDescription = isSelectLoading
    ? "Loading available accounts."
    : accountOptions.length
    ? "Choose the account that should own this transaction."
    : "No accounts found yet. Create one to proceed.";

  const accountPlaceholder = isSelectLoading
    ? "Loading accounts..."
    : accountOptions.length
    ? "Select account"
    : "No accounts available";

  return (
    <FieldGroup className="grid gap-6 lg:grid-cols-2">
      <Controller
        name="transaction_type"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="transaction_type">Transaction Type</FieldLabel>
            <FieldDescription>Choose deposit or withdrawal.</FieldDescription>
            <FieldContent>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="transaction_type" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRANSACTION_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.transaction_type && (
                <FieldError
                  errors={[{ message: errors.transaction_type.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="account"
        control={control}
        rules={{ required: "Account is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="account_id">Account</FieldLabel>
            <FieldDescription>{accountDescription}</FieldDescription>
            <FieldContent>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={
                  isSelectLoading || (!field.value && !accountOptions.length)
                }
              >
                <SelectTrigger
                  id="account_id"
                  className="w-full"
                  aria-busy={isSelectLoading}
                >
                  <SelectValue placeholder={accountPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {isSelectLoading ? (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      Loading accounts...
                    </div>
                  ) : accountOptions.length ? (
                    accountOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-muted-foreground">
                      No accounts available
                    </div>
                  )}
                </SelectContent>
              </Select>
              {errors.account && (
                <FieldError errors={[{ message: errors.account.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
