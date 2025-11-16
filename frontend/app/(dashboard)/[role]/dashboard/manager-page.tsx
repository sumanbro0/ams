"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";

const revenueTrend = [
  { month: "Jan", revenue: 45000, target: 50000 },
  { month: "Feb", revenue: 52000, target: 50000 },
  { month: "Mar", revenue: 48000, target: 50000 },
  { month: "Apr", revenue: 61000, target: 55000 },
  { month: "May", revenue: 55000, target: 55000 },
  { month: "Jun", revenue: 67000, target: 60000 },
  { month: "Jul", revenue: 72000, target: 65000 },
  { month: "Aug", revenue: 78000, target: 70000 },
  { month: "Sep", revenue: 85000, target: 75000 },
  { month: "Oct", revenue: 92000, target: 80000 },
  { month: "Nov", revenue: 98000, target: 85000 },
  { month: "Dec", revenue: 105000, target: 90000 },
];

const comparisonData = [
  { period: "Q1 2023", revenue: 120000, expenses: 85000 },
  { period: "Q2 2023", revenue: 145000, expenses: 95000 },
  { period: "Q3 2023", revenue: 165000, expenses: 110000 },
  { period: "Q4 2023", revenue: 180000, expenses: 120000 },
  { period: "Q1 2024", revenue: 195000, expenses: 125000 },
];

const expenseCategories = [
  { name: "Salaries", value: 45000, color: "#3b82f6" },
  { name: "Operations", value: 28000, color: "#8b5cf6" },
  { name: "Marketing", value: 15000, color: "#10b981" },
  { name: "Software", value: 12000, color: "#f59e0b" },
  { name: "Utilities", value: 8000, color: "#ef4444" },
];

export default function ManagerDashboard() {
  const totalRevenue = 195000;
  const totalExpenses = 125000;
  const netProfit = totalRevenue - totalExpenses;
  const cashFlow = 89000;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manager Dashboard</h1>
          <p className="text-muted-foreground">
            Strategic financial overview and insights
          </p>
        </div>
        <Badge variant="outline" className="text-orange-600 border-orange-600">
          <AlertCircle className="mr-1 h-3 w-3" />5 Pending Approvals
        </Badge>
      </div>

      {/* Financial KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalRevenue.toLocaleString()}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +18.2% from last quarter
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalExpenses.toLocaleString()}
            </div>
            <div className="flex items-center text-xs text-red-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +4.2% from last quarter
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${netProfit.toLocaleString()}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +35.8% from last quarter
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cash Flow</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${cashFlow.toLocaleString()}
            </div>
            <div className="flex items-center text-xs text-green-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              Healthy position
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trends</CardTitle>
          <CardDescription>
            Monthly revenue vs target (Last 6 months)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              revenue: {
                label: "Actual Revenue",
                color: "var(--chart-1)",
              },
              target: {
                label: "Target",
                color: "var(--chart-3)",
              },
            }}
            className="h-[300px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--color-revenue)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="var(--color-target)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quarterly Comparison */}
        <Card>
          <CardHeader>
            <CardTitle>Quarterly Comparison</CardTitle>
            <CardDescription>Revenue and expenses over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                revenue: {
                  label: "Revenue",
                  color: "var(--chart-1)",
                },
                expenses: {
                  label: "Expenses",
                  color: "var(--chart-2)",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" />
                  <Bar dataKey="expenses" fill="var(--color-expenses)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Top Expense Categories */}
        <Card>
          <CardHeader>
            <CardTitle>Top Expense Categories</CardTitle>
            <CardDescription>Current quarter breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                salaries: {
                  label: "Salaries",
                  color: "    var(--chart-1)",
                },
                operations: {
                  label: "Operations",
                  color: "var(--chart-2)",
                },
                marketing: {
                  label: "Marketing",
                  color: "var(--chart-3)",
                },
                software: {
                  label: "Software",
                  color: "var(--chart-4)",
                },
                utilities: {
                  label: "Utilities",
                  color: "var(--chart-5)",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={[
                      { name: "salaries", value: 45000 },
                      { name: "operations", value: 28000 },
                      { name: "marketing", value: 15000 },
                      { name: "software", value: 12000 },
                      { name: "utilities", value: 8000 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => {
                      const labels = {
                        salaries: "Salaries",
                        operations: "Operations",
                        marketing: "Marketing",
                        software: "Software",
                        utilities: "Utilities",
                      };
                      return `${labels[name as keyof typeof labels]} ${(
                        percent * 100
                      ).toFixed(0)}%`;
                    }}
                    outerRadius={80}
                    dataKey="value"
                  >
                    <Cell fill="var(--color-salaries)" />
                    <Cell fill="var(--color-operations)" />
                    <Cell fill="var(--color-marketing)" />
                    <Cell fill="var(--color-software)" />
                    <Cell fill="var(--color-utilities)" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="mt-4 space-y-2">
              {expenseCategories.map((category, idx) => (
                <div
                  key={category.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: `hsl(var(--chart-${idx + 1}))`,
                      }}
                    />
                    <span className="text-sm">{category.name}</span>
                  </div>
                  <span className="text-sm font-medium">
                    ${category.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
