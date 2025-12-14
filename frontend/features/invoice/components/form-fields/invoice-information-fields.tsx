"use client";

import { Control, FieldErrors } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { InvoiceCreateSchema } from "@/client";

interface InvoiceInformationFieldsProps {
  control: Control<InvoiceCreateSchema>;
  errors: FieldErrors<InvoiceCreateSchema>;
}

export function InvoiceInformationFields({
  control,
  errors,
}: InvoiceInformationFieldsProps) {
  return (
    <FieldGroup className="grid gap-6 md:grid-cols-2">
      <Controller
        name="invoice_number"
        control={control}
        rules={{ required: "Invoice number is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="invoice_number">Invoice Number</FieldLabel>
            <FieldContent>
              <Input id="invoice_number" {...field} />
              {errors.invoice_number && (
                <FieldError
                  errors={[{ message: errors.invoice_number.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="customer_name"
        control={control}
        rules={{ required: "Customer is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="customer_name">Customer</FieldLabel>
            <FieldContent>
              <Input
                value={field.value}
                onChange={field.onChange}
                placeholder="John Doe"
              />
              {errors.customer_name && (
                <FieldError
                  errors={[{ message: errors.customer_name.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="email"
        control={control}
        rules={{
          pattern: {
            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            message: "Invalid email address",
          },
        }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <FieldContent>
              <Input
                id="email"
                type="email"
                placeholder="customer@example.com"
                {...field}
                value={field.value || ""}
              />
              {errors.email && (
                <FieldError errors={[{ message: errors.email.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="issue_date"
        control={control}
        rules={{ required: "Issue date is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="issue_date">Issue Date</FieldLabel>
            <FieldContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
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
                    selected={new Date(field.value)}
                    onSelect={(date) => field.onChange(date?.toISOString())}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.issue_date && (
                <FieldError errors={[{ message: errors.issue_date.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="due_date"
        control={control}
        rules={{ required: "Due date is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="due_date">Due Date</FieldLabel>
            <FieldContent>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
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
                    selected={new Date(field.value)}
                    onSelect={(date) => field.onChange(date?.toISOString())}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.due_date && (
                <FieldError errors={[{ message: errors.due_date.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
