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
import { TransactionFormValues } from "../../types";
import { PAYMENT_METHOD_OPTIONS } from "../../constants";

interface AmountPaymentFieldsProps {
  control: Control<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
}

export function AmountPaymentFields({
  control,
  errors,
}: AmountPaymentFieldsProps) {
  return (
    <FieldGroup className="grid gap-6 lg:grid-cols-2">
      <Controller
        name="amount"
        control={control}
        rules={{
          required: "Amount is required",
          validate: (value) => {
            const parsed = Number.parseFloat(value);
            return !Number.isNaN(parsed) || "Enter a valid amount";
          },
        }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="amount">Amount</FieldLabel>
            <FieldDescription>Enter the amount in NPR.</FieldDescription>
            <FieldContent>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                {...field}
              />
              {errors.amount && (
                <FieldError errors={[{ message: errors.amount.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="payment_method"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="payment_method">Payment Method</FieldLabel>
            <FieldDescription>
              Select how the payment was made.
            </FieldDescription>
            <FieldContent>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="payment_method" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHOD_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.payment_method && (
                <FieldError
                  errors={[{ message: errors.payment_method.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
