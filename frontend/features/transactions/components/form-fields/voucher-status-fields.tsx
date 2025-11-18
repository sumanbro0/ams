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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { TransactionFormValues } from "../../types";
import { STATUS_OPTIONS } from "../../constants";

interface VoucherStatusFieldsProps {
  control: Control<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
}

export function VoucherStatusFields({
  control,
  errors,
}: VoucherStatusFieldsProps) {
  return (
    <FieldGroup className="grid gap-4 md:grid-cols-2">
      <Controller
        name="voucher_number"
        control={control}
        rules={{ required: "Voucher number is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="voucher_number">Voucher Number</FieldLabel>
            <FieldContent>
              <Input
                id="voucher_number"
                placeholder="e.g., VCH001"
                {...field}
              />
              {errors.voucher_number && (
                <FieldError
                  errors={[{ message: errors.voucher_number.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="status"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="status">Status</FieldLabel>
            <FieldContent>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.status && (
                <FieldError errors={[{ message: errors.status.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
