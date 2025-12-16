import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { KeyMetricsSchema } from "@/client";

interface KeyMetricsCardProps {
  data?: KeyMetricsSchema | null;
}

export function KeyMetricsCard({ data }: KeyMetricsCardProps) {
  const avgTransactionSize = data?.avg_transaction_size ?? 0;
  const mostUsedPaymentMethod =
    data?.most_used_payment_method?.payment_method ?? "N/A";
  const failedTransactions = data?.failed_transactions ?? 0;
  const topSpendingCategory = data?.top_spending_category?.category ?? "N/A";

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
            {formatCurrency(avgTransactionSize)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Most Used Method</p>
          <p className="text-2xl font-bold">{mostUsedPaymentMethod}</p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Failed Transactions</p>
          <p className="text-2xl font-bold text-rose-500">
            {failedTransactions}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Top Spending Category</p>
          <p className="text-2xl font-bold">{topSpendingCategory}</p>
        </div>
      </CardContent>
    </Card>
  );
}
