import { formatCurrency } from "@/lib/utils";
import {
  DollarSign,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { useGetBillSummaryQuery } from "../use-api";

export function BillsSummary() {
  const { data: billsSummary } = useGetBillSummaryQuery();
  const SUMMARY_CONFIG = [
    {
      title: "Total Unpaid",
      value: billsSummary?.data?.total_unpaid ?? 0,
      className: "text-foreground",
      icon: DollarSign,
      iconClassName: "text-blue-600 bg-blue-600/10",
    },
    {
      title: "Overdue Bills",
      value: billsSummary?.data?.overdue_bills ?? 0,
      className: "text-red-600",
      isCount: true,
      icon: AlertCircle,
      iconClassName: "text-red-600 bg-red-600/10",
    },
    {
      title: "Due This Week",
      value: billsSummary?.data?.due_this_week ?? 0,
      className: "text-orange-600",
      isCount: true,
      icon: Calendar,
      iconClassName: "text-orange-600 bg-orange-600/10",
    },
    {
      title: "Monthly Average",
      value: billsSummary?.data?.monthly_average ?? 0,
      className: "text-foreground",
      icon: TrendingUp,
      iconClassName: "text-purple-600 bg-purple-600/10 ",
    },
  ];

  return (
    <div className="mb-4 grid gap-4  lg:grid-cols-4">
      {SUMMARY_CONFIG.map((config) => {
        const Icon = config.icon;
        return (
          <div
            key={config.title}
            className="rounded-lg border bg-card p-4 h-28 flex flex-col justify-center"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {config.title}
              </div>
              <div className={`rounded-full p-2 ${config.iconClassName}`}>
                <Icon className={`h-6 w-6`} />
              </div>
            </div>
            <div
              className={`mt-2 text-2xl font-semibold ${
                config.className ?? ""
              }`}
            >
              {config.isCount ? config.value : formatCurrency(config.value)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
