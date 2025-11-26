"use client";

import { Control, FieldErrors, useWatch } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CURRENCY, formatCurrency } from "@/lib/utils";
import { InvoiceCreateSchema } from "@/client";

interface InvoiceCalculationsFieldsProps {
  control: Control<InvoiceCreateSchema>;
  errors: FieldErrors<InvoiceCreateSchema>;
}

export function InvoiceCalculationsFields({
  control,
  errors,
}: InvoiceCalculationsFieldsProps) {
  const items = useWatch({
    control,
    name: "items",
    defaultValue: [],
  });
  const taxRate = useWatch({
    control,
    name: "tax_rate",
    defaultValue: 0,
  });
  const discount = useWatch({
    control,
    name: "discount",
    defaultValue: 0,
  });

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.rate) * item.quantity || 0),
    0
  );
  const taxAmount = (subtotal * Number(taxRate)) / 100;
  const total = subtotal + taxAmount - Number(discount);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center py-4 border-t">
        <span className="text-muted-foreground">Subtotal</span>
        <span className="font-medium">{formatCurrency(subtotal)}</span>
      </div>

      <FieldGroup className="grid gap-6 md:grid-cols-2">
        <Controller
          name="tax_rate"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="tax_rate">Tax Rate (%)</FieldLabel>
              <FieldContent>
                <Input
                  id="tax_rate"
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
              <FieldLabel htmlFor="discount">Discount ({CURRENCY})</FieldLabel>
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
        <span className="text-xl font-bold">{formatCurrency(total)}</span>
      </div>
    </div>
  );
}
