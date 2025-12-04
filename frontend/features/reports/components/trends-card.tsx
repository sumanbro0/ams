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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { Line, LineChart, CartesianGrid, XAxis } from "recharts";
import {
  depositsWithdrawalsTrendData,
  depositsWithdrawalsConfig,
} from "../data";

export function TrendsCard() {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Trends</CardTitle>
        <CardDescription>
          Deposits vs Withdrawals over the last 6 months.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="h-[200px] w-full">
          <ChartContainer
            config={depositsWithdrawalsConfig}
            className="h-full w-full"
          >
            <LineChart
              data={depositsWithdrawalsTrendData}
              margin={{
                top: 5,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Line
                type="monotone"
                dataKey="deposits"
                stroke="var(--color-deposits)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="withdrawals"
                stroke="var(--color-withdrawals)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
