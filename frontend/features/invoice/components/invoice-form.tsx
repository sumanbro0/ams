"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSet, FieldLegend } from "@/components/ui/field";
import { ScrollArea } from "@/components/ui/scroll-area";
import { InvoiceInformationFields } from "./form-fields/invoice-information-fields";
import { InvoiceItemsFields } from "./form-fields/invoice-items-fields";
import { InvoiceCalculationsFields } from "./form-fields/invoice-calculations-fields";
import { InvoiceNotesFields } from "./form-fields/invoice-notes-fields";
import { useCreateInvoiceMutation, useUpdateInvoiceMutation } from "../use-api";
import { toast } from "sonner";
import type { InvoiceOutSchema, InvoiceCreateSchema } from "@/client";

type InvoiceFormProps = {
  invoice?: InvoiceOutSchema | null;
  onSuccess?: () => void;
  onCancel: () => void;
};

export function InvoiceForm({
  invoice,
  onSuccess,
  onCancel,
}: InvoiceFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<InvoiceCreateSchema>({
    defaultValues: {
      invoice_number: `INV-${Date.now().toString().slice(-6)}`,
      customer_name: "",
      email: "",
      note: "",
      tax_rate: 10,
      discount: 0,
      items: [],
    },
  });

  const createMutation = useCreateInvoiceMutation();
  const updateMutation = useUpdateInvoiceMutation();

  useEffect(() => {
    if (invoice) {
      reset({
        invoice_number: invoice.invoice_number,
        customer_name: invoice.customer_name,
        email: invoice.email || "",
        note: invoice.note || "",
        tax_rate: Number(invoice.tax_rate),
        discount: Number(invoice.discount),
        items: invoice.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          rate: Number(item.rate),
        })),

        due_date: invoice.due_date,
        issue_date: invoice.issue_date,
      });
    } else {
      reset({
        invoice_number: `INV-${Date.now().toString().slice(-6)}`,
        customer_name: "",
        email: "",
        note: "",
        tax_rate: 10,
        discount: 0,
        items: [],
        due_date: new Date().toISOString().split("T")[0],
        issue_date: new Date().toISOString().split("T")[0],
      });
    }
  }, [invoice, reset]);

  const onFormSubmit = (data: InvoiceCreateSchema) => {
    const baseData = {
      invoice_number: data.invoice_number,
      customer_name: data.customer_name,
      email: data.email || undefined,
      issue_date: data.issue_date.split("T")[0],
      due_date: data.due_date.split("T")[0],
      note: data.note,
      tax_rate: data.tax_rate,
      discount: data.discount,
      items: data.items.map((item) => ({
        description: item.description,
        rate: item.rate,
        quantity: item.quantity,
      })),
    };

    if (invoice) {
      updateMutation.mutate(
        {
          id: Number(invoice.id),
          data: baseData,
        },
        {
          onSuccess: () => {
            toast.success("Invoice updated successfully");
            onSuccess?.();
          },
          onError: (error) => {
            toast.error(error.message || "Failed to update invoice");
          },
        }
      );
    } else {
      createMutation.mutate(baseData, {
        onSuccess: () => {
          toast.success("Invoice created successfully");
          onSuccess?.();
        },
        onError: (error) => {
          toast.error(error.message || "Failed to create invoice");
        },
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onFormSubmit)}
      className="flex flex-col h-full"
    >
      <ScrollArea
        className="flex-1 px-6"
        style={{ maxHeight: "calc(90vh - 140px)" }}
      >
        <FieldGroup className="space-y-6 pb-6 pt-6">
          <FieldSet>
            <FieldLegend>Invoice Information</FieldLegend>
            <InvoiceInformationFields control={control} errors={errors} />
          </FieldSet>

          <FieldSet>
            <div className="flex items-center justify-between mb-4">
              <FieldLegend>Invoice Items</FieldLegend>
            </div>
            <InvoiceItemsFields
              control={control}
              errors={errors}
              setValue={setValue}
            />
          </FieldSet>

          <FieldSet>
            <FieldLegend>Invoice Calculations</FieldLegend>
            <InvoiceCalculationsFields control={control} errors={errors} />
          </FieldSet>

          <FieldSet>
            <InvoiceNotesFields control={control} errors={errors} />
          </FieldSet>
        </FieldGroup>
      </ScrollArea>

      <div className="px-6 pb-6 pt-4 border-t flex w-full justify-between">
        {invoice && (
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              // Handle delete in parent or pass a delete handler
            }}
            className="hidden"
          >
            Delete
          </Button>
        )}
        <div className="flex gap-2 ml-auto">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : invoice
              ? "Save"
              : "Create"}{" "}
            Invoice
          </Button>
        </div>
      </div>
    </form>
  );
}
