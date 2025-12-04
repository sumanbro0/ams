"use client";

import { useCallback, useState } from "react";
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

export default function ReportsPage() {
  const [isExporting, setIsExporting] = useState(false);

  const exportToPDF = useCallback(async () => {
    setIsExporting(true);
    try {
      const blob = await pdf(<PDFDocument />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "financial-report.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    } finally {
      setIsExporting(false);
    }
  }, []);

  return (
    <div className="space-y-4 p-2 pt-6 sm:p-4 md:p-8">
      <ReportHeader onExport={exportToPDF} isExporting={isExporting} />

      <div className="space-y-4">
        <SummaryCards />

        <div className="flex flex-col lg:flex-row gap-4">
          {/* Left Column */}
          <div className="flex flex-col gap-4 lg:w-[57%]">
            <IncomeStatementCard />
            <TrendsCard />
            <div className="grid gap-4 md:grid-cols-2">
              <TransactionStatusCard />
              <PaymentMethodsCard />
            </div>
            <KeyMetricsCard />
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-4 lg:w-[43%]">
            <CashFlowCard />
            <AccountSummaryCard />
            <SpendingCategoriesCard />
          </div>
        </div>
      </div>
    </div>
  );
}
