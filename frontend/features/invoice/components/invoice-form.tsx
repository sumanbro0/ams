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
import { Invoice, InvoiceFormData } from "../types";

type InvoiceFormProps = {
  invoice?: Invoice | null;
  onSave: (data: any) => void;
  onCancel: () => void;
};

const customers = [
  { id: "CUST-001", name: "Acme Corp" },
  { id: "CUST-002", name: "TechStart Inc" },
  { id: "CUST-003", name: "Global Solutions" },
];

export function InvoiceForm({ invoice, onSave, onCancel }: InvoiceFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    defaultValues: {
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      customerName: "",
      customerId: "",
      issueDate: new Date(),
      dueDate: new Date(),
      paymentTerms: "Net 30",
      status: "draft",
      notes: "",
      taxRate: 10,
      discount: 0,
      items: [],
    },
  });

  const items = watch("items");
  const taxRate = watch("taxRate");
  const discount = watch("discount");

  useEffect(() => {
    if (invoice) {
      reset({
        invoiceNumber: invoice.invoiceNumber,
        customerName: invoice.customerName,
        customerId: invoice.customerId,
        issueDate: new Date(invoice.issueDate),
        dueDate: new Date(invoice.dueDate),
        paymentTerms: invoice.paymentTerms,
        status: invoice.status,
        notes: invoice.notes,
        taxRate: invoice.taxRate,
        discount: invoice.discount,
        items: invoice.items,
      });
    } else {
      reset({
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        customerName: "",
        customerId: "",
        issueDate: new Date(),
        dueDate: new Date(),
        paymentTerms: "Net 30",
        status: "draft",
        notes: "",
        taxRate: 10,
        discount: 0,
        items: [],
      });
    }
  }, [invoice, reset]);

  const subtotal = items.reduce((sum, item) => sum + (item.amount || 0), 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount - discount;

  const onFormSubmit = (data: InvoiceFormData) => {
    // Update customer name based on selected customer ID
    const selectedCustomer = customers.find((c) => c.id === data.customerId);
    const customerName = selectedCustomer
      ? selectedCustomer.name
      : data.customerName;

    const invoiceData = {
      ...data,
      customerName,
      issueDate: data.issueDate.toISOString().split("T")[0],
      dueDate: data.dueDate.toISOString().split("T")[0],
      amount: total,
      subtotal,
      taxAmount,
      total,
    };
    onSave(invoiceData);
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
              items={items}
              setValue={setValue}
            />
          </FieldSet>

          <FieldSet>
            <FieldLegend>Invoice Calculations</FieldLegend>
            <InvoiceCalculationsFields
              control={control}
              errors={errors}
              subtotal={subtotal}
              total={total}
            />
          </FieldSet>

          <FieldSet>
            <FieldLegend>Notes</FieldLegend>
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
            className="hidden" // Hiding delete here as it's handled in modal usually, or we can expose it
          >
            Delete
          </Button>
        )}
        <div className="flex gap-2 ml-auto">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{invoice ? "Save" : "Create"} Invoice</Button>
        </div>
      </div>
    </form>
  );
}
