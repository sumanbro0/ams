"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldContent,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { InvoiceCreateSchema } from "@/client";

interface InvoiceNotesFieldsProps {
  control: Control<InvoiceCreateSchema>;
  errors: FieldErrors<InvoiceCreateSchema>;
}

export function InvoiceNotesFields({
  control,
  errors,
}: InvoiceNotesFieldsProps) {
  return (
    <Controller
      name="note"
      control={control}
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor="note">Notes</FieldLabel>
          <FieldContent>
            <Textarea
              id="note"
              placeholder="Add any notes or terms..."
              className="min-h-[100px]"
              {...field}
              value={field.value || ""}
            />
            {errors.note && (
              <FieldError errors={[{ message: errors.note.message }]} />
            )}
          </FieldContent>
        </Field>
      )}
    />
  );
}
