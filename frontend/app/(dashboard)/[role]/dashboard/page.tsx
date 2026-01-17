"use client";

import { useCallback, useState, useTransition } from "react";
import { pdf } from "@react-pdf/renderer";
import { ReportHeader } from "@/features/dashboard/components/report-header";
import { SummaryCards } from "@/features/dashboard/components/summary-cards";
import { IncomeStatementCard } from "@/features/dashboard/components/income-statement-card";
import { CashFlowCard } from "@/features/dashboard/components/cash-flow-card";
import { AccountSummaryCard } from "@/features/dashboard/components/account-summary-card";
import { TrendsCard } from "@/features/dashboard/components/trends-card";
import { KeyMetricsCard } from "@/features/dashboard/components/key-metrics-card";
import { TransactionStatusCard } from "@/features/dashboard/components/transaction-status-card";
import { PaymentMethodsCard } from "@/features/dashboard/components/payment-methods-card";
import { SpendingCategoriesCard } from "@/features/dashboard/components/spending-categories-card";
import { PDFDocument } from "@/features/dashboard/components/pdf-document";
import { PermissionAlert } from "@/features/dashboard/components/permission-alert";
import {
  useGetReportSummary,
  useGetReportFinancials,
  useGetReportAnalytics,
  useGetReportInsights,
} from "@/features/dashboard/use-report-api";
import { usePermissionCheck } from "@/hooks/use-permissions";
import { format, subMonths } from "date-fns";
import { parseAsJson, useQueryState } from "nuqs";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import ReportsLoading from "./loading";

const dateRangeSchema = z.object({
  from: z.string(),
  to: z.string(),
});

export default function DashboardPage() {
  const { hasPermission, isHydrating } = usePermissionCheck();
  const canViewReports =
    hasPermission("transaction.view_report") || hasPermission("view_report");

  const [isExporting, setIsExporting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [dateRange, setDateRange] = useQueryState(
    "dateRange",
    parseAsJson(dateRangeSchema.parse).withDefault({
      from: format(subMonths(new Date(), 1), "yyyy-MM-dd"),
      to: format(new Date(), "yyyy-MM-dd"),
    })
  );

  // Parallel queries - React Query handles concurrent requests automatically
  const {
    data: summary,
    isLoading: summaryLoading,
    error: summaryError,
  } = useGetReportSummary({
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    enabled: canViewReports,
  });

  const {
    data: financials,
    isLoading: financialsLoading,
    error: financialsError,
  } = useGetReportFinancials({
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    enabled: canViewReports,
  });

  const {
    data: analytics,
    isLoading: analyticsLoading,
    error: analyticsError,
  } = useGetReportAnalytics({
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    enabled: canViewReports,
  });

  const {
    data: insights,
    isLoading: insightsLoading,
    error: insightsError,
  } = useGetReportInsights({
    dateFrom: dateRange.from,
    dateTo: dateRange.to,
    enabled: canViewReports,
  });

  const isLoading = summaryLoading || financialsLoading || analyticsLoading || insightsLoading;
  const error = summaryError || financialsError || analyticsError || insightsError;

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
      // Combine all report data for PDF export
      const reportData = {
        first_row_stats: summary,
        income_statement: financials?.income_statement,
        cash_flow_summary: financials?.cash_flow_summary,
        account_summaries: financials?.account_summaries,
        trends: analytics?.trends,
        transaction_status_counts: analytics?.transaction_status_counts,
        payment_method_counts: analytics?.payment_method_counts,
        key_metrics: insights?.key_metrics,
        top_spending_categories: insights?.top_spending_categories,
        date_from: dateRange.from,
        date_to: dateRange.to,
      };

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
      // Error handled silently
    } finally {
      setIsExporting(false);
    }
  }, [summary, financials, analytics, insights, dateRange]);

  if (isLoading || isHydrating) {
    return <ReportsLoading />;
  }

  // Show simplified dashboard for users without report permission
  if (!canViewReports) {
    return (
      <div className="space-y-4 pt-6 md:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your account management system.
          </p>
        </div>

        <PermissionAlert />
      </div>
    );
  }

  // Show loading state

  // Show error state
  if (error) {
    return (
      <div className="space-y-4 pt-6 md:p-8">
        <ReportHeader
          onExport={exportToPDF}
          isExporting={isExporting}
          onGenerate={handleGenerate}
          isGenerating={isPending}
          initialDateRange={dateRange}
        />
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Error Loading Report
            </CardTitle>
            <CardDescription>
              {error instanceof Error
                ? error.message
                : "Failed to load report data"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Please try again or contact support if the problem persists.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4  pt-6  md:p-8">
      <ReportHeader
        onExport={exportToPDF}
        isExporting={isExporting}
        onGenerate={handleGenerate}
        isGenerating={isPending}
        initialDateRange={dateRange}
        canExport={!!summary}
      />

      <div className="space-y-4">
        <SummaryCards data={summary} />

        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex flex-col gap-4 lg:w-[57%]">
            <IncomeStatementCard data={financials?.income_statement} />
            <TrendsCard data={analytics?.trends} />
            <div className="grid gap-4 md:grid-cols-2">
              <TransactionStatusCard
                data={analytics?.transaction_status_counts}
              />
              <PaymentMethodsCard data={analytics?.payment_method_counts} />
            </div>
            <KeyMetricsCard data={insights?.key_metrics} />
          </div>

          <div className="flex flex-col gap-4 lg:w-[43%]">
            <CashFlowCard data={financials?.cash_flow_summary} />
            <AccountSummaryCard data={financials?.account_summaries} />
            <SpendingCategoriesCard
              data={insights?.top_spending_categories}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
