"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldContent, FieldLabel } from "@/components/ui/field";
import { InvoiceFormData } from "../../types";

interface InvoiceNotesFieldsProps {
  control: Control<InvoiceFormData>;
  errors: FieldErrors<InvoiceFormData>;
}

export function InvoiceNotesFields({
  control,
  errors,
}: InvoiceNotesFieldsProps) {
  return (
    <Controller
      name="notes"
      control={control}
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <FieldContent>
            <Textarea
              id="notes"
              placeholder="Additional notes or payment instructions..."
              rows={4}
              {...field}
            />
          </FieldContent>
        </Field>
      )}
    />
  );
}
