"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

type Invoice = {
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
  const [reminderType, setReminderType] = useState<"email" | "sms">("email");
  const [message, setMessage] = useState("");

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

  const handleSendReminder = () => {
    // Simulate sending reminder
    toast(
      "Reminder Sent" +
        (reminderType === "email" ? "Email" : "SMS") +
        " reminder sent to " +
        invoice?.customerName
    );
    onOpenChange(false);
    setMessage("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Send Payment Reminder</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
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
                  <span className="font-medium">
                    ${invoice.total.toFixed(2)}
                  </span>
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
          <div className="space-y-3">
            <Label>Send via</Label>
            <RadioGroup
              value={reminderType}
              onValueChange={(value: "email" | "sms") => setReminderType(value)}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="email" />
                <Label htmlFor="email" className="font-normal cursor-pointer">
                  Email
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sms" id="sms" />
                <Label htmlFor="sms" className="font-normal cursor-pointer">
                  SMS/Text Message
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="message">Message</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setMessage(
                    reminderType === "email"
                      ? defaultEmailMessage
                      : defaultSmsMessage
                  )
                }
              >
                Use Template
              </Button>
            </div>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                reminderType === "email"
                  ? "Enter your email message..."
                  : "Enter your SMS message (max 160 characters)..."
              }
              rows={reminderType === "email" ? 8 : 4}
              maxLength={reminderType === "sms" ? 160 : undefined}
            />
            {reminderType === "sms" && (
              <p className="text-xs text-muted-foreground">
                {message.length}/160 characters
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSendReminder} disabled={!message.trim()}>
            Send Reminder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
