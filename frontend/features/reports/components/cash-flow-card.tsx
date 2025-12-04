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
import {
  dailyBalanceTrendData,
  cashFlowSummary,
  balanceTrendConfig,
} from "../data";
import { formatCurrency } from "@/lib/utils";

export function CashFlowCard() {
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
              {formatCurrency(cashFlowSummary.openingBalance)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Closing Balance</p>
            <p className="text-xl font-bold">
              {formatCurrency(cashFlowSummary.closingBalance)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Deposits</p>
            <p className="text-xl font-bold text-emerald-500">
              +{formatCurrency(cashFlowSummary.totalDeposits)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Withdrawals</p>
            <p className="text-xl font-bold text-rose-500">
              -{formatCurrency(cashFlowSummary.totalWithdrawals)}
            </p>
          </div>
        </div>

        <div className="h-[200px] w-full">
          <ChartContainer config={balanceTrendConfig} className="h-full w-full">
            <AreaChart
              data={dailyBalanceTrendData}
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
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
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
        </div>
      </CardContent>
    </Card>
  );
}
