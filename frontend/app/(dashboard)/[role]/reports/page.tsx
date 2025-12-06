"use client";

import { useCallback, useState, useTransition } from "react";
import { pdf } from "@react-pdf/renderer";
import { ReportHeader } from "@/features/reports/components/report-header";
import { SummaryCards } from "@/features/reports/components/summary-cards";
import { IncomeStatementCard } from "@/features/reports/components/income-statement-card";
import { CashFlowCard } from "@/features/reports/components/cash-flow-card";
import { AccountSummaryCard } from "@/features/reports/components/account-summary-card";
import { TrendsCard } from "@/features/reports/components/trends-card";
import { KeyMetricsCard } from "@/features/reports/components/key-metrics-card";
import { TransactionStatusCard } from "@/features/reports/components/transaction-status-card";
import { PaymentMethodsCard } from "@/features/reports/components/payment-methods-card";
import { SpendingCategoriesCard } from "@/features/reports/components/spending-categories-card";
import { PDFDocument } from "@/features/reports/components/pdf-document";
import { useGetReportsPageInfoSuspense } from "@/features/reports/use-report-api";
import { format, subMonths } from "date-fns";
import { parseAsJson, useQueryState } from "nuqs";
import { z } from "zod";

const dateRangeSchema = z.object({
  from: z.string(),
  to: z.string(),
});

export default function ReportsPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [dateRange, setDateRange] = useQueryState(
    "dateRange",
    parseAsJson(dateRangeSchema.parse).withDefault({
      from: format(subMonths(new Date(), 1), "yyyy-MM-dd"),
      to: format(new Date(), "yyyy-MM-dd"),
    })
  );

  const { data: reportResponse } = useGetReportsPageInfoSuspense({
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
  });

  const reportData = reportResponse?.data;

  const handleGenerate = useCallback(
    (newDateRange: { from: string; to: string }) => {
      startTransition(() => {
        setDateRange(newDateRange);
      });
    },
    [setDateRange]
  );

  const exportToPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      const blob = await pdf(
        <PDFDocument data={reportData} dateRange={dateRange} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `financial-report-${dateRange.from}-to-${dateRange.to}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    } finally {
      setIsExporting(false);
    }
  }, [reportData, dateRange]);

  return (
    <div className="space-y-4  pt-6  md:p-8">
      <ReportHeader
        onExport={exportToPDF}
        isExporting={isExporting}
        onGenerate={handleGenerate}
        isGenerating={isPending}
        initialDateRange={dateRange}
      />

      <div className="space-y-4">
        <SummaryCards data={reportData?.first_row_stats} />

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex flex-col gap-4 lg:w-[57%]">
            <IncomeStatementCard data={reportData?.income_statement} />
            <TrendsCard data={reportData?.trends} />
            <div className="grid gap-4 md:grid-cols-2">
              <TransactionStatusCard
                data={reportData?.transaction_status_counts}
              />
              <PaymentMethodsCard data={reportData?.payment_method_counts} />
            </div>
            <KeyMetricsCard data={reportData?.key_metrics} />
          </div>

          <div className="flex flex-col gap-4 lg:w-[43%]">
            <CashFlowCard data={reportData?.cash_flow_summary} />
            <AccountSummaryCard data={reportData?.account_summaries} />
            <SpendingCategoriesCard
              data={reportData?.top_spending_categories}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
