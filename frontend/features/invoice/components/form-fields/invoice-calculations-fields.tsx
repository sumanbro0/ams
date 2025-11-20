"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { InvoiceFormData } from "../../types";

interface InvoiceCalculationsFieldsProps {
  control: Control<InvoiceFormData>;
  errors: FieldErrors<InvoiceFormData>;
  subtotal: number;
  total: number;
}

export function InvoiceCalculationsFields({
  control,
  errors,
  subtotal,
  total,
}: InvoiceCalculationsFieldsProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center py-4 border-t">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium">${subtotal.toFixed(2)}</span>
      </div>

      <FieldGroup className="grid gap-6 md:grid-cols-2">
        <Controller
          name="taxRate"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="taxRate">Tax Rate (%)</FieldLabel>
              <FieldContent>
                <Input
                  id="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  {...field}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value) || 0;
                    field.onChange(Math.min(Math.max(value, 0), 100));
                  }}
                />
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="discount"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="discount">Discount ($)</FieldLabel>
              <FieldContent>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  {...field}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value) || 0;
                    field.onChange(Math.max(value, 0));
                  }}
                />
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <div className="flex justify-between items-center py-4 border-t">
        <span className="text-lg font-semibold">Total</span>
        <span className="text-xl font-bold">${total.toFixed(2)}</span>
      </div>
    </div>
  );
}
