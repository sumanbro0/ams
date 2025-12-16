"use client";

import * as React from "react";
import { Label, Pie, PieChart } from "recharts";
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
import { transactionStatusConfig } from "../data";
import type { TransactionStatusCountSchema } from "@/client";

interface TransactionStatusCardProps {
  data?: TransactionStatusCountSchema[];
}

export function TransactionStatusCard({ data }: TransactionStatusCardProps) {
  const statusData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map((item) => ({
      status: item.status.toLowerCase(),
      count: item.count,
      fill: `var(--color-${item.status.toLowerCase()})`,
    }));
  }, [data]);

  const totalTransactions = React.useMemo(() => {
    return statusData.reduce((acc, curr) => acc + curr.count, 0);
  }, [statusData]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Status Distribution</CardTitle>
        <CardDescription>Breakdown of transactions by status.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="h-full min-h-[250px]">
          {statusData.length > 0 ? (
            <ChartContainer
              config={transactionStatusConfig}
              className="mx-auto aspect-square max-h-[250px] h-full"
            >
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={statusData}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={60}
                  strokeWidth={5}
                >
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                        return (
                          <text
                            x={viewBox.cx}
                            y={viewBox.cy}
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            <tspan
                              x={viewBox.cx}
                              y={viewBox.cy}
                              className="fill-foreground text-3xl font-bold"
                            >
                              {totalTransactions.toLocaleString()}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 24}
                              className="fill-muted-foreground"
                            >
                              Transactions
                            </tspan>
                          </text>
                        );
                      }
                    }}
                  />
                </Pie>
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground">
              No status data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
