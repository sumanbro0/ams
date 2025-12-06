"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { balanceTrendConfig } from "../data";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import type { CashFlowSummarySchema } from "@/client";

interface CashFlowCardProps {
  data?: CashFlowSummarySchema | null;
}

export function CashFlowCard({ data }: CashFlowCardProps) {
  const openingBalance = data?.starting_balance ?? 0;
  const closingBalance = data?.ending_balance ?? 0;
  const totalDeposits = data?.total_deposits ?? 0;
  const totalWithdrawals = data?.total_withdrawals ?? 0;
  const chartData = data?.chart_data ?? [];

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Cash Flow</CardTitle>
        <CardDescription>
          Cash flow summary and daily balance trend.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col justify-between">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Opening Balance</p>
            <p className="text-xl font-bold">
              {formatCurrency(openingBalance)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Closing Balance</p>
            <p className="text-xl font-bold">
              {formatCurrency(closingBalance)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Deposits</p>
            <p className="text-xl font-bold text-emerald-500">
              +{formatCurrency(totalDeposits)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Withdrawals</p>
            <p className="text-xl font-bold text-rose-500">
              -{formatCurrency(totalWithdrawals)}
            </p>
          </div>
        </div>

        <div className="h-[200px] w-full">
          {chartData.length > 0 ? (
            <ChartContainer
              config={balanceTrendConfig}
              className="h-full w-full "
            >
              <AreaChart
                data={chartData}
                margin={{
                  top: 5,
                  right: 10,
                  left: 10,
                  bottom: 0,
                }}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  interval="preserveStartEnd"
                  minTickGap={32}
                  tickFormatter={(value) => format(new Date(value), "MMM d")}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      labelFormatter={(value) =>
                        format(new Date(value), "MMM d, yyyy")
                      }
                    />
                  }
                />
                <Area
                  dataKey="balance"
                  type="natural"
                  fill="var(--color-balance)"
                  fillOpacity={0.4}
                  stroke="var(--color-balance)"
                />
              </AreaChart>
            </ChartContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground">
              No chart data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
