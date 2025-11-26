"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SendReminderForm } from "./send-reminder-form";
import { toast } from "sonner";
import type { InvoiceOutSchema } from "@/client";
import { useSendReminderMutation } from "../use-api";

type SendReminderModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: InvoiceOutSchema | null;
};

export function SendReminderModal({
  open,
  onOpenChange,
  invoice,
}: SendReminderModalProps) {
  const sendReminderMutation = useSendReminderMutation();

  const handleSendReminder = (data: { reminderType: string }) => {
    if (!invoice) return;

    sendReminderMutation.mutate(
      {
        id: Number(invoice.id),
        message: data.reminderType === "email" ? "Email" : "SMS",
      },
      {
        onSuccess: () => {
          toast.success(
            `${
              data.reminderType === "email" ? "Email" : "SMS"
            } reminder sent to ${invoice.customer_name}`
          );
          onOpenChange(false);
        },
        onError: (error) => {
          toast.error(error.message || "Failed to send reminder");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Send Payment Reminder</DialogTitle>
        </DialogHeader>

        <SendReminderForm
          invoice={invoice}
          onSend={handleSendReminder}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
