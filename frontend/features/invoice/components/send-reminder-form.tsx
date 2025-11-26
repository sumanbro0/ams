"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import type { InvoiceOutSchema } from "@/client";

type ReminderFormData = {
  message: string;
};

type SendReminderFormProps = {
  invoice: InvoiceOutSchema | null;
  onSend: (data: any) => void;
  onCancel: () => void;
};

export function SendReminderForm({
  invoice,
  onSend,
  onCancel,
}: SendReminderFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReminderFormData>({
    defaultValues: {
      message: "",
    },
  });

  const defaultEmailMessage = invoice
    ? `Dear ${
        invoice.customer_name
      },\n\nThis is a friendly reminder that invoice ${
        invoice.invoice_number
      } for $${Number(invoice.total).toFixed(2)} was due on ${new Date(
        invoice.due_date
      ).toLocaleDateString()}.\n\nPlease arrange payment at your earliest convenience.\n\nThank you for your business.`
    : "";

  useEffect(() => {
    if (invoice) {
      reset({
        message: "",
      });
    }
  }, [invoice, reset]);

  const onFormSubmit = (data: ReminderFormData) => {
    const reminderData = {
      ...data,
      invoice: invoice
        ? {
            id: invoice.id,
            invoice_number: invoice.invoice_number,
            customer_name: invoice.customer_name,
            total: invoice.total,
            due_date: invoice.due_date,
          }
        : null,
    };
    onSend(reminderData);
  };

  const handleUseTemplate = () => {
    setValue("message", defaultEmailMessage);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <FieldGroup className="space-y-6">
        {/* Invoice Info */}
        {invoice && (
          <div className="rounded-lg border bg-muted/50 p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">Invoice:</span>{" "}
                <span className="font-medium">{invoice.invoice_number}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Customer:</span>{" "}
                <span className="font-medium">{invoice.customer_name}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Amount:</span>{" "}
                <span className="font-medium">
                  {formatCurrency(Number(invoice.total))}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Due Date:</span>{" "}
                <span className="font-medium">
                  {new Date(invoice.due_date).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Message */}
        <Controller
          name="message"
          control={control}
          rules={{ required: "Message is required" }}
          render={({ field }) => (
            <Field>
              <div className="flex items-center justify-between">
                <FieldLabel htmlFor="message">Message</FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleUseTemplate}
                >
                  Use Template
                </Button>
              </div>
              <FieldContent>
                <Textarea
                  id="message"
                  placeholder={"Enter your email message..."}
                  rows={8}
                  {...field}
                />

                {errors.message && (
                  <FieldError errors={[{ message: errors.message.message }]} />
                )}
              </FieldContent>
            </Field>
          )}
        />
      </FieldGroup>

      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Send Reminder</Button>
      </div>
    </form>
  );
}
