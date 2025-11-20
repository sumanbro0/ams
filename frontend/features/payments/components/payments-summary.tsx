import { DollarSign, FileText, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type PaymentsSummaryProps = {
  totalPayments: number;
  invoicePayments: number;
  billPayments: number;
};

export function PaymentsSummary({
  totalPayments,
  invoicePayments,
  billPayments,
}: PaymentsSummaryProps) {
  return (
    <div className="mb-4 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${totalPayments.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">All recorded payments</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            Invoice Payments
          </CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${invoicePayments.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">
            Received from customers
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bill Payments</CardTitle>
          <Receipt className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${billPayments.toLocaleString()}
          </div>
          <p className="text-xs text-muted-foreground">Paid to vendors</p>
        </CardContent>
      </Card>
    </div>
  );
}
