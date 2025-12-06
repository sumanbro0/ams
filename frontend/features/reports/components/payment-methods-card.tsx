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
import { paymentMethodConfig } from "../data";
import type { PaymentMethodCountSchema } from "@/client";

interface PaymentMethodsCardProps {
  data?: PaymentMethodCountSchema[];
}

export function PaymentMethodsCard({ data }: PaymentMethodsCardProps) {
  const paymentData = React.useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map((item) => ({
      method: item.payment_method,
      count: item.count,
    }));
  }, [data]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Payment Methods</CardTitle>
        <CardDescription>Transactions by payment method.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="h-full min-h-[250px] w-full">
          {paymentData.length > 0 ? (
            <ChartContainer config={paymentMethodConfig}>
              <BarChart accessibilityLayer data={paymentData}>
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
          ) : (
            <div className="h-full w-full flex items-center justify-center text-muted-foreground">
              No payment method data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
