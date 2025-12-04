import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { keyMetricsData } from "../data";
import { formatCurrency } from "@/lib/utils";

export function KeyMetricsCard() {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Key Metrics</CardTitle>
        <CardDescription>High-level performance indicators.</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 grid gap-4 sm:grid-cols-2 content-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Avg Transaction Size</p>
          <p className="text-2xl font-bold">
            {formatCurrency(keyMetricsData.avgTransactionSize)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Most Used Method</p>
          <p className="text-2xl font-bold">
            {keyMetricsData.mostUsedPaymentMethod}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Failed Tx Rate</p>
          <p className="text-2xl font-bold text-rose-500">
            {keyMetricsData.failedTransactionPercent}%
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Top Spending Category</p>
          <p className="text-2xl font-bold">
            {keyMetricsData.topSpendingCategory}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
