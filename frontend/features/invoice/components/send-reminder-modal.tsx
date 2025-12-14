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
import { ScrollArea } from "@/components/ui/scroll-area";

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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-3xl max-h-[calc(100vh-100px)] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <DialogTitle>Send Payment Reminder</DialogTitle>
        </DialogHeader>

        <ScrollArea className=" px-6 h-[calc(100svh-200px)]">
          <div className="pr-4">
            <SendReminderForm
              invoice={invoice}
              onCancel={() => onOpenChange(false)}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
