"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TransactionFormValues } from "../../types";

interface ClassificationFieldsProps {
  control: Control<TransactionFormValues>;
  errors: FieldErrors<TransactionFormValues>;
}

export function ClassificationFields({
  control,
  errors,
}: ClassificationFieldsProps) {
  return (
    <>
      <FieldGroup className="grid gap-6 lg:grid-cols-2">
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel>Date</FieldLabel>
              <FieldDescription>
                This is the posting date for the transaction.
              </FieldDescription>
              <FieldContent>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => field.onChange(date ?? new Date())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {errors.date && (
                  <FieldError errors={[{ message: errors.date.message }]} />
                )}
              </FieldContent>
            </Field>
          )}
        />

        <Controller
          name="category"
          control={control}
          rules={{ required: "Category is required" }}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="category">Category</FieldLabel>
              <FieldDescription>
                Helps group similar entries for reporting.
              </FieldDescription>
              <FieldContent>
                <Input
                  id="category"
                  placeholder="e.g., Sales, Office Supplies"
                  {...field}
                />
                {errors.category && (
                  <FieldError errors={[{ message: errors.category.message }]} />
                )}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <Controller
        name="description"
        control={control}
        rules={{ required: "Description is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <FieldDescription>
              Share context that will help during reviews.
            </FieldDescription>
            <FieldContent>
              <Textarea
                id="description"
                placeholder="Enter transaction description"
                {...field}
              />
              {errors.description && (
                <FieldError
                  errors={[{ message: errors.description.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />
    </>
  );
}
