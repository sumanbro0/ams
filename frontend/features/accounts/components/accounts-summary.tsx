import { AccountTypeChoices } from "@/client";
import { formatCurrency } from "@/lib/utils";
import { useSummaryQuery } from "../use-api";

type SummaryConfig = {
  title: string;
  type: AccountTypeChoices;
  className?: string;
  absolute?: boolean;
  value: number;
};

export function AccountsSummary() {
  const { data: summary } = useSummaryQuery();
  const SUMMARY_CONFIG: SummaryConfig[] = [
    {
      title: "Total Assets",
      type: "ASSET",
      value: summary?.data?.total_assets ?? 0,
    },
    {
      title: "Total Liabilities",
      type: "LIABILITY",
      className: "text-destructive",
      absolute: true,
      value: summary?.data?.total_liabilities ?? 0,
    },
    {
      title: "Total Income",
      type: "INCOME",
      value: summary?.data?.total_income ?? 0,
    },
    {
      title: "Total Expenses",
      type: "EXPENSE",
      className: "text-destructive",
      absolute: true,
      value: summary?.data?.total_expenses ?? 0,
    },
  ];
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {SUMMARY_CONFIG.map((config) => (
        <div key={config.title} className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">{config.title}</div>
          <div
            className={`mt-2 text-2xl font-semibold ${config.className ?? ""}`}
          >
            {formatCurrency(config.value)}
          </div>
        </div>
      ))}
    </div>
  );
}
