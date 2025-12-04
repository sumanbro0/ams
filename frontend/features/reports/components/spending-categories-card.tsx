"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
import { expenseByCategoryData, categoryConfig } from "../data";

export function SpendingCategoriesCard() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Top Spending Categories</CardTitle>
        <CardDescription>Expenses broken down by category.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex items-center justify-center">
        <ScrollArea className="h-[400px] w-full" showShadows>
          <div className="min-h-[400px] w-full pr-4 flex  items-center">
            <ChartContainer
              config={categoryConfig}
              className="h-full w-full block"
            >
              <BarChart
                accessibilityLayer
                data={expenseByCategoryData}
                layout="vertical"
                margin={{
                  left: 0,
                }}
              >
                <CartesianGrid horizontal={false} />
                <YAxis
                  dataKey="category"
                  type="category"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  width={100}
                />
                <XAxis type="number" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar
                  dataKey="amount"
                  layout="vertical"
                  fill="var(--chart-2)"
                  radius={5}
                />
              </BarChart>
            </ChartContainer>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
