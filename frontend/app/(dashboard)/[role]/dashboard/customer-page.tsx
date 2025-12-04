"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DollarSign,
  FileText,
  CreditCard,
  AlertCircle,
  Download,
  Calendar,
} from "lucide-react";

const recentInvoices = [
  {
    id: "INV-001",
    date: "2024-01-15",
    amount: 5000,
    status: "paid",
    dueDate: "2024-01-20",
  },
  {
    id: "INV-002",
    date: "2024-01-10",
    amount: 3500,
    status: "paid",
    dueDate: "2024-01-15",
  },
  {
    id: "INV-003",
    date: "2024-01-05",
    amount: 7200,
    status: "paid",
    dueDate: "2024-01-10",
  },
  {
    id: "INV-004",
    date: "2023-12-28",
    amount: 4800,
    status: "paid",
    dueDate: "2024-01-05",
  },
  {
    id: "INV-005",
    date: "2023-12-20",
    amount: 6200,
    status: "paid",
    dueDate: "2023-12-28",
  },
];

const recentPayments = [
  {
    id: "PAY-001",
    date: "2024-01-14",
    amount: 5000,
    method: "Bank Transfer",
    invoice: "INV-001",
  },
  {
    id: "PAY-002",
    date: "2024-01-09",
    amount: 3500,
    method: "Credit Card",
    invoice: "INV-002",
  },
  {
    id: "PAY-003",
    date: "2024-01-04",
    amount: 7200,
    method: "Bank Transfer",
    invoice: "INV-003",
  },
  {
    id: "PAY-004",
    date: "2023-12-27",
    amount: 4800,
    method: "PayPal",
    invoice: "INV-004",
  },
  {
    id: "PAY-005",
    date: "2023-12-19",
    amount: 6200,
    method: "Bank Transfer",
    invoice: "INV-005",
  },
];

const upcomingPayments = [
  { invoice: "INV-006", amount: 8500, dueDate: "2024-01-25", daysLeft: 10 },
  { invoice: "INV-007", amount: 4200, dueDate: "2024-02-01", daysLeft: 17 },
];

export default function CustomerDashboard() {
  const accountBalance = 26700;
  const outstandingAmount = 12700;

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Customer Portal</h1>
          <p className="text-muted-foreground">
            View your account details and payment history
          </p>
        </div>
        <Button>
          <CreditCard className="mr-2 h-4 w-4" />
          Make Payment
        </Button>
      </div>

      {/* Payment Due Reminders */}
      {upcomingPayments.length > 0 && (
        <div className="space-y-3">
          {upcomingPayments.map((payment) => (
            <Alert
              key={payment.invoice}
              className="border-orange-200 bg-orange-50"
            >
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="ml-2">
                <span className="font-medium">Payment Due:</span> Invoice{" "}
                {payment.invoice} for ${payment.amount.toLocaleString()} is due
                on {payment.dueDate} ({payment.daysLeft} days remaining)
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Account Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Account Balance
            </CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${accountBalance.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Total paid to date
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Outstanding Amount
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              ${outstandingAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              2 invoices pending payment
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription>Your last 5 invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentInvoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{invoice.id}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground">
                          {invoice.date}
                        </p>
                        <Badge
                          variant={
                            invoice.status === "paid"
                              ? "secondary"
                              : "destructive"
                          }
                          className="text-xs"
                        >
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">
                      ${invoice.amount.toLocaleString()}
                    </span>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
            <CardDescription>Your last 5 payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100 text-green-600">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium">{payment.id}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {payment.method} • {payment.date}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        For {payment.invoice}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-green-600">
                    ${payment.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Summary</CardTitle>
          <CardDescription>
            Quick overview of your payment status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">7</p>
                <p className="text-sm text-muted-foreground">Total Invoices</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 rounded-lg bg-green-100 text-green-600">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">5</p>
                <p className="text-sm text-muted-foreground">Paid Invoices</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 border rounded-lg">
              <div className="p-2 rounded-lg bg-orange-100 text-orange-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">2</p>
                <p className="text-sm text-muted-foreground">
                  Pending Invoices
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
