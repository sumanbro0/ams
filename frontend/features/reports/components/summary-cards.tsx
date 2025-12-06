import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowDownRight,
  ArrowUpRight,
  DollarSign,
  CreditCard,
  Activity,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { FirstRowStats } from "@/client";

interface SummaryCardsProps {
  data?: FirstRowStats | null;
}

function calculatePercentageChange(current: number, past: number): number {
  if (past === 0) return current > 0 ? 100 : 0;
  return ((current - past) / Math.abs(past)) * 100;
}

export function SummaryCards({ data }: SummaryCardsProps) {
  const totalIncome = data?.total_income ?? 0;
  const totalExpenses = data?.total_expense ?? 0;
  const netProfit = data?.net_profit ?? 0;
  const transactionCount = data?.transactions_count ?? 0;

  const hasPastData =
    data?.past_total_income !== undefined && data?.past_total_income !== null;

  const incomeChange = hasPastData
    ? calculatePercentageChange(totalIncome, data.past_total_income ?? 0)
    : null;
  const expenseChange = hasPastData
    ? calculatePercentageChange(totalExpenses, data.past_total_expense ?? 0)
    : null;
  const profitChange = hasPastData
    ? calculatePercentageChange(netProfit, data.past_net_profit ?? 0)
    : null;
  const transactionChange = hasPastData
    ? transactionCount - (data.past_transactions_count ?? 0)
    : null;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(totalIncome)}
          </div>
          {incomeChange !== null && (
            <p className="text-xs text-muted-foreground">
              <span
                className={`flex items-center ${
                  incomeChange >= 0 ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {incomeChange >= 0 ? "+" : ""}
                {incomeChange.toFixed(1)}%{" "}
                {incomeChange >= 0 ? (
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                ) : (
                  <ArrowDownRight className="ml-1 h-3 w-3" />
                )}
              </span>
              from last period
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatCurrency(totalExpenses)}
          </div>
          {expenseChange !== null && (
            <p className="text-xs text-muted-foreground">
              <span
                className={`flex items-center ${
                  expenseChange <= 0 ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {expenseChange >= 0 ? "+" : ""}
                {expenseChange.toFixed(1)}%{" "}
                {expenseChange <= 0 ? (
                  <ArrowDownRight className="ml-1 h-3 w-3" />
                ) : (
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                )}
              </span>
              from last period
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(netProfit)}</div>
          {profitChange !== null && (
            <p className="text-xs text-muted-foreground">
              <span
                className={`flex items-center ${
                  profitChange >= 0 ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {profitChange >= 0 ? "+" : ""}
                {profitChange.toFixed(1)}%{" "}
                {profitChange >= 0 ? (
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                ) : (
                  <ArrowDownRight className="ml-1 h-3 w-3" />
                )}
              </span>
              from last period
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Transactions</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{transactionCount}</div>
          {transactionChange !== null && (
            <p className="text-xs text-muted-foreground">
              <span
                className={`flex items-center ${
                  transactionChange >= 0 ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {transactionChange >= 0 ? "+" : ""}
                {transactionChange}{" "}
                {transactionChange >= 0 ? (
                  <ArrowUpRight className="ml-1 h-3 w-3" />
                ) : (
                  <ArrowDownRight className="ml-1 h-3 w-3" />
                )}
              </span>
              from last period
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
