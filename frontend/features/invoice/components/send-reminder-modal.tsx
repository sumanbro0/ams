"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SendReminderForm, Invoice } from "./send-reminder-form";
import { toast } from "sonner";

type SendReminderModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
};

export function SendReminderModal({
  open,
  onOpenChange,
  invoice,
}: SendReminderModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Send Payment Reminder</DialogTitle>
        </DialogHeader>

        <SendReminderForm
          invoice={invoice}
          onSend={(data) => {
            console.log("Reminder data submitted:", data);
            toast.success(
              `${
                data.reminderType === "email" ? "Email" : "SMS"
              } reminder sent to ${invoice?.customerName}`
            );
            onOpenChange(false);
          }}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
