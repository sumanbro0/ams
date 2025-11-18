import { formatCurrency } from "@/lib/utils";

export function BillsSummary() {
  // Hardcoded summary as requested by user
  const SUMMARY_CONFIG = [
    {
      title: "Total Unpaid",
      value: 12450.0,
      className: "text-foreground",
    },
    {
      title: "Overdue Bills",
      value: 3,
      className: "text-destructive",
      isCount: true,
    },
    {
      title: "Paid This Month",
      value: 8,
      isCount: true,
    },
  ];

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-3">
      {SUMMARY_CONFIG.map((config) => (
        <div key={config.title} className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">{config.title}</div>
          <div
            className={`mt-2 text-2xl font-semibold ${config.className ?? ""}`}
          >
            {config.isCount ? config.value : formatCurrency(config.value)}
          </div>
        </div>
      ))}
    </div>
  );
}
