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

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerId: string;
  amount: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  dueDate: string;
  issueDate: string;
  total: number;
};

type ReminderFormData = {
  reminderType: "email" | "sms";
  message: string;
};

type SendReminderFormProps = {
  invoice: Invoice | null;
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
      reminderType: "email",
      message: "",
    },
  });

  const reminderType = watch("reminderType");

  const defaultEmailMessage = invoice
    ? `Dear ${
        invoice.customerName
      },\n\nThis is a friendly reminder that invoice ${
        invoice.invoiceNumber
      } for $${invoice.total.toFixed(2)} was due on ${new Date(
        invoice.dueDate
      ).toLocaleDateString()}.\n\nPlease arrange payment at your earliest convenience.\n\nThank you for your business.`
    : "";

  const defaultSmsMessage = invoice
    ? `Reminder: Invoice ${invoice.invoiceNumber} ($${invoice.total.toFixed(
        2
      )}) is ${invoice.status === "overdue" ? "overdue" : "due"} ${new Date(
        invoice.dueDate
      ).toLocaleDateString()}. Please arrange payment.`
    : "";

  useEffect(() => {
    if (invoice) {
      reset({
        reminderType: "email",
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
            invoiceNumber: invoice.invoiceNumber,
            customerName: invoice.customerName,
            total: invoice.total,
            dueDate: invoice.dueDate,
          }
        : null,
    };
    onSend(reminderData);
  };

  const handleUseTemplate = () => {
    setValue(
      "message",
      reminderType === "email" ? defaultEmailMessage : defaultSmsMessage
    );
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
                <span className="font-medium">{invoice.invoiceNumber}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Customer:</span>{" "}
                <span className="font-medium">{invoice.customerName}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Amount:</span>{" "}
                <span className="font-medium">${invoice.total.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Due Date:</span>{" "}
                <span className="font-medium">
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Reminder Type */}
        <Controller
          name="reminderType"
          control={control}
          render={({ field }) => (
            <Field>
              <FieldLabel>Send via</FieldLabel>
              <FieldContent>
                <RadioGroup value={field.value} onValueChange={field.onChange}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="email" id="email" />
                    <FieldLabel
                      htmlFor="email"
                      className="font-normal cursor-pointer"
                    >
                      Email
                    </FieldLabel>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="sms" id="sms" />
                    <FieldLabel
                      htmlFor="sms"
                      className="font-normal cursor-pointer"
                    >
                      SMS/Text Message
                    </FieldLabel>
                  </div>
                </RadioGroup>
              </FieldContent>
            </Field>
          )}
        />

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
                  placeholder={
                    reminderType === "email"
                      ? "Enter your email message..."
                      : "Enter your SMS message (max 160 characters)..."
                  }
                  rows={reminderType === "email" ? 8 : 4}
                  maxLength={reminderType === "sms" ? 160 : undefined}
                  {...field}
                />
                {reminderType === "sms" && (
                  <FieldDescription>
                    {field.value.length}/160 characters
                  </FieldDescription>
                )}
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
