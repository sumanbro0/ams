import { Badge } from "@/components/ui/badge";

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

const STATUS_CONFIG: Record<
  InvoiceStatus,
  { label: string; className: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  },
  sent: {
    label: "Sent",
    className: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  },
  overdue: {
    label: "Overdue",
    className: "bg-red-500/10 text-red-400 border-red-500/20",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  },
};

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus;
  isReminderSent?: boolean;
}

export function InvoiceStatusBadge({
  status,
  isReminderSent = false,
}: InvoiceStatusBadgeProps) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.draft;

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={config.className}>
        {config.label}
      </Badge>
      {isReminderSent && (
        <Badge
          variant="outline"
          className="bg-amber-500/10 text-amber-400 border-amber-500/20"
        >
          Reminder Sent
        </Badge>
      )}
    </div>
  );
}
