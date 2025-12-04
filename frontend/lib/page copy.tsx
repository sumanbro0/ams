"use client";

import { Activity, useState } from "react";
import { revenueData } from "@/features/reports/data";
import { ReportHeader } from "@/features/reports/components/old/report-header";
import { ReportConfiguration } from "@/features/reports/components/old/report-configuration";
import { ReportStats } from "@/features/reports/components/old/report-stats";
import { ProfitLossChart } from "@/features/reports/components/old/profit-loss-chart";
import { CashFlowChart } from "@/features/reports/components/old/cash-flow-chart";
import { RevenueByCategoryChart } from "@/features/reports/components/old/revenue-by-category-chart";
import { AccountsSummaryChart } from "@/features/reports/components/old/accounts-summary-chart";

export default function ReportsPageCopy() {
  const [reportType, setReportType] = useState("profit-loss");
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(2024, 0, 1),
    to: new Date(2024, 5, 30),
  });

  const totalRevenue = revenueData.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = revenueData.reduce(
    (sum, item) => sum + item.expenses,
    0
  );
  const netProfit = totalRevenue - totalExpenses;
  const profitMargin = ((netProfit / totalRevenue) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <ReportHeader />

      <ReportConfiguration
        reportType={reportType}
        setReportType={setReportType}
        dateRange={dateRange}
        setDateRange={setDateRange}
      />

      <ReportStats
        totalRevenue={totalRevenue}
        totalExpenses={totalExpenses}
        netProfit={netProfit}
        profitMargin={profitMargin}
      />
      {reportType === "profit-loss" && <ProfitLossChart />}
      {reportType === "cash-flow" && <CashFlowChart />}
      {reportType === "revenue-by-category" && <RevenueByCategoryChart />}
      {reportType === "accounts-summary" && <AccountsSummaryChart />}
    </div>
  );
}
