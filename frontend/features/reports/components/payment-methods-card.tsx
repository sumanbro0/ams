"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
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
import { paymentMethodData, paymentMethodConfig } from "../data";

export function PaymentMethodsCard() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Payment Methods</CardTitle>
        <CardDescription>Transactions by payment method.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="h-full min-h-[250px] w-full">
          <ChartContainer config={paymentMethodConfig}>
            <BarChart accessibilityLayer data={paymentMethodData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="method"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="count" fill="var(--color-count)" radius={8} />
            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
