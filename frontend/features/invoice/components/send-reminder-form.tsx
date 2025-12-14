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
import { useGetInvoiceReminders, useSendReminderMutation } from "../use-api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { pdf } from "@react-pdf/renderer";
import { InvoicePDF } from "./invoice-pdf";

type ReminderFormData = {
  message: string;
};

type SendReminderFormProps = {
  invoice: InvoiceOutSchema | null;
  onCancel: () => void;
};

export function SendReminderForm({ invoice, onCancel }: SendReminderFormProps) {
  const sendReminderMutation = useSendReminderMutation();

  const handleSendReminder = async (data: ReminderFormData) => {
    if (!invoice) return;

    if (!invoice.email) {
      toast.error(
        "Invoice email address is required. Please update the invoice with an email address."
      );
      return;
    }

    const attachment = await pdf(<InvoicePDF invoice={invoice} />).toBlob();

    sendReminderMutation.mutate(
      {
        id: Number(invoice.id),
        message: data.message,
        attachment: attachment,
      },
      {
        onSuccess: () => {
          toast.success(`Email reminder sent to ${invoice.email}`);
          onCancel?.();
        },
        onError: (error) => {
          toast.error(error.message || "Failed to send reminder");
        },
      }
    );
  };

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

  const { data: pastReminders = [], isLoading: isLoadingReminders } =
    useGetInvoiceReminders(invoice?.id ?? null);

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
    handleSendReminder(reminderData);
  };

  const handleUseTemplate = () => {
    setValue("message", defaultEmailMessage);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <FieldGroup className="space-y-6 pb-6">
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
                <span className="text-muted-foreground">Email:</span>{" "}
                <span className="font-medium">
                  {invoice.email || (
                    <span className="text-destructive">No email address</span>
                  )}
                </span>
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
            {!invoice.email && (
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
                <strong>Warning:</strong> This invoice does not have an email
                address. Please update the invoice with an email address before
                sending a reminder.
              </div>
            )}
          </div>
        )}

        {/* Past Reminders */}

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
                  className="min-h-[100px]"
                  id="message"
                  placeholder={"Enter your email message..."}
                  rows={24}
                  {...field}
                />

                {errors.message && (
                  <FieldError errors={[{ message: errors.message.message }]} />
                )}
              </FieldContent>
            </Field>
          )}
        />
        {pastReminders.length > 0 ? (
          <div className="space-y-2">
            <FieldLabel>Past Reminders ({pastReminders.length})</FieldLabel>
            <div className="space-y-4">
              {pastReminders.map((reminder: any) => (
                <div key={reminder.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{reminder.sent_to}</span>
                      <span className="text-muted-foreground">
                        {format(
                          new Date(reminder.sent_at),
                          "MMM dd, yyyy 'at' HH:mm"
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground whitespace-pre-wrap bg-muted/50 p-3 rounded">
                    {reminder.message}
                  </div>
                  {reminder.id !==
                    pastReminders[pastReminders.length - 1]?.id && (
                    <Separator />
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : isLoadingReminders ? (
          <Skeleton className="h-48 w-full rounded-md" />
        ) : (
          <div className="text-sm text-muted-foreground">
            No past reminders found.
          </div>
        )}
      </FieldGroup>

      <div className="flex justify-end gap-2 pt-4 pb-6 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={sendReminderMutation.isPending}>
          {sendReminderMutation.isPending ? "Sending..." : "Send Reminder"}
        </Button>
      </div>
    </form>
  );
}
