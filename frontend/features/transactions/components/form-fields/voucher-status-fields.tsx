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
    </FieldGroup>
  );
}
