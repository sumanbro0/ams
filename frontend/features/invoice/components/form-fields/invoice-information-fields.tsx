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
import { InvoiceFormData } from "../../types";

const customers = [
  { id: "CUST-001", name: "Acme Corp" },
  { id: "CUST-002", name: "TechStart Inc" },
  { id: "CUST-003", name: "Global Solutions" },
];

interface InvoiceInformationFieldsProps {
  control: Control<InvoiceFormData>;
  errors: FieldErrors<InvoiceFormData>;
}

export function InvoiceInformationFields({
  control,
  errors,
}: InvoiceInformationFieldsProps) {
  return (
    <FieldGroup className="grid gap-6 md:grid-cols-2">
      <Controller
        name="invoiceNumber"
        control={control}
        rules={{ required: "Invoice number is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="invoiceNumber">Invoice Number</FieldLabel>
            <FieldContent>
              <Input id="invoiceNumber" {...field} />
              {errors.invoiceNumber && (
                <FieldError
                  errors={[{ message: errors.invoiceNumber.message }]}
                />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="customerId"
        control={control}
        rules={{ required: "Customer is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="customerId">Customer</FieldLabel>
            <FieldContent>
              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);
                  const customer = customers.find((c) => c.id === value);
                  // Note: Customer name is handled in the parent component
                }}
              >
                <SelectTrigger id="customerId" className="w-full">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.customerId && (
                <FieldError errors={[{ message: errors.customerId.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="issueDate"
        control={control}
        rules={{ required: "Issue date is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="issueDate">Issue Date</FieldLabel>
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
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.issueDate && (
                <FieldError errors={[{ message: errors.issueDate.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="dueDate"
        control={control}
        rules={{ required: "Due date is required" }}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="dueDate">Due Date</FieldLabel>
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
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.dueDate && (
                <FieldError errors={[{ message: errors.dueDate.message }]} />
              )}
            </FieldContent>
          </Field>
        )}
      />

      <Controller
        name="paymentTerms"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="paymentTerms">Payment Terms</FieldLabel>
            <FieldContent>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="paymentTerms" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Due on Receipt">Due on Receipt</SelectItem>
                  <SelectItem value="Net 7">Net 7</SelectItem>
                  <SelectItem value="Net 15">Net 15</SelectItem>
                  <SelectItem value="Net 30">Net 30</SelectItem>
                  <SelectItem value="Net 60">Net 60</SelectItem>
                </SelectContent>
              </Select>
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
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>
        )}
      />
    </FieldGroup>
  );
}
