"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Svg,
  Path,
  Rect,
  Circle,
  Line,
  G,
} from "@react-pdf/renderer";
import { formatCurrency } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import type { ReportSchema } from "@/client/types.gen";

// Props interface
interface PDFDocumentProps {
  data?: ReportSchema | null;
  dateRange: { from: string; to: string };
}

// Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 30,
    borderBottomWidth: 2,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 12,
    color: "#6b7280",
  },
  dateText: {
    fontSize: 10,
    color: "#9ca3af",
    marginTop: 4,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  sectionDescription: {
    fontSize: 10,
    color: "#6b7280",
    marginBottom: 12,
  },
  // Summary Cards - 2 per row layout
  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    width: "48%",
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  summaryCardTitle: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 4,
  },
  summaryCardValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
  },
  summaryCardChange: {
    fontSize: 8,
    marginTop: 4,
  },
  positiveChange: {
    color: "#10b981",
  },
  negativeChange: {
    color: "#ef4444",
  },
  // Tables
  table: {
    width: "100%",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#374151",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tableCell: {
    fontSize: 10,
    color: "#4b5563",
  },
  tableCellBold: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#111827",
  },
  // Grid layouts
  gridRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  gridCol2: {
    width: "48%",
  },
  gridCol3: {
    width: "31%",
  },
  // Metric cards
  metricCard: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 10,
    color: "#6b7280",
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  // Chart container
  chartContainer: {
    marginTop: 12,
    alignItems: "center",
  },
  // Footer
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 10,
  },
  footerText: {
    fontSize: 8,
    color: "#9ca3af",
  },
  pageNumber: {
    fontSize: 8,
    color: "#6b7280",
  },
});

// Helper for date formatting
const formatDateForDisplay = (dateStr: string) => {
  return format(new Date(dateStr), "MMM d, yyyy");
};

// Helper for chart date labels (daily: "Jan 2")
const formatChartDate = (dateStr: string) => {
  return format(new Date(dateStr), "MMM d");
};

// Helper for chart month labels (monthly: "Jan 2025")
const formatChartMonth = (monthStr: string) => {
  return format(parseISO(`${monthStr}-01`), "MMM yyyy");
};

// Simple Bar Chart Component
interface BarChartProps {
  data: { label: string; value: number }[];
  width?: number;
  height?: number;
  barColor?: string;
}

const SimpleBarChart = ({
  data,
  width = 400,
  height = 150,
  barColor = "#3b82f6",
}: BarChartProps) => {
  const maxValue = Math.max(...data.map((d) => d.value));
  const barWidth = (width - 60) / data.length - 8;
  const chartHeight = height - 30;

  return (
    <Svg width={width} height={height}>
      {/* Y-axis */}
      <Line x1="40" y1="10" x2="40" y2={chartHeight} stroke="#e5e7eb" />
      {/* X-axis */}
      <Line
        x1="40"
        y1={chartHeight}
        x2={width - 10}
        y2={chartHeight}
        stroke="#e5e7eb"
      />
      {/* Bars */}
      {data.map((item, index) => {
        const barHeight = (item.value / maxValue) * (chartHeight - 20);
        const x = 50 + index * (barWidth + 8);
        const y = chartHeight - barHeight;
        return (
          <G key={index}>
            <Rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={barColor}
              rx={2}
            />
            {/* Label */}
            <Text
              x={x + barWidth / 2}
              y={chartHeight + 12}
              style={{
                fontSize: 7,
                textAnchor: "middle" as const,
                fill: "#6b7280",
              }}
            >
              {item.label.slice(0, 6)}
            </Text>
          </G>
        );
      })}
    </Svg>
  );
};

// Simple Line Chart Component
interface LineChartProps {
  data: { label: string; values: { key: string; value: number }[] }[];
  width?: number;
  height?: number;
  colors?: string[];
}

const SimpleLineChart = ({
  data,
  width = 400,
  height = 150,
  colors = ["#10b981", "#ef4444"],
}: LineChartProps) => {
  const allValues = data.flatMap((d) => d.values.map((v) => v.value));
  const maxValue = Math.max(...allValues);
  const chartWidth = width - 60;
  const chartHeight = height - 40;

  const getPoints = (key: string) => {
    return data
      .map((item, index) => {
        const value = item.values.find((v) => v.key === key)?.value || 0;
        const x = 50 + (index * chartWidth) / (data.length - 1);
        const y = 20 + chartHeight - (value / maxValue) * chartHeight;
        return `${x},${y}`;
      })
      .join(" ");
  };

  const keys = data[0]?.values.map((v) => v.key) || [];

  return (
    <Svg width={width} height={height}>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <Line
          key={i}
          x1="50"
          y1={20 + chartHeight * (1 - ratio)}
          x2={width - 10}
          y2={20 + chartHeight * (1 - ratio)}
          stroke="#e5e7eb"
          strokeDasharray="2,2"
        />
      ))}
      {/* Lines */}
      {keys.map((key, i) => (
        <Path
          key={key}
          d={`M ${getPoints(key).split(" ").join(" L ")}`}
          stroke={colors[i] || "#3b82f6"}
          strokeWidth={2}
          fill="none"
        />
      ))}
      {/* X-axis labels */}
      {data.map((item, index) => {
        const x = 50 + (index * chartWidth) / (data.length - 1);
        return (
          <Text
            key={index}
            x={x}
            y={height - 5}
            style={{
              fontSize: 7,
              textAnchor: "middle" as const,
              fill: "#6b7280",
            }}
          >
            {item.label}
          </Text>
        );
      })}
    </Svg>
  );
};

// Simple Pie Chart Component
interface PieChartProps {
  data: { label: string; value: number; color: string }[];
  width?: number;
  height?: number;
}

const SimplePieChart = ({ data, width = 200, height = 200 }: PieChartProps) => {
  const total = data.reduce((acc, d) => acc + d.value, 0);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 20;

  let currentAngle = -90; // Start from top

  const getArcPath = (startAngle: number, endAngle: number) => {
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <Svg width={width} height={height}>
      {data.map((item, index) => {
        const angle = (item.value / total) * 360;
        const startAngle = currentAngle;
        const endAngle = currentAngle + angle;
        currentAngle = endAngle;
        return (
          <Path
            key={index}
            d={getArcPath(startAngle, endAngle)}
            fill={item.color}
          />
        );
      })}
      {/* Center circle for donut effect */}
      <Circle cx={centerX} cy={centerY} r={radius * 0.5} fill="#ffffff" />
      {/* Center text */}
      <Text
        x={centerX}
        y={centerY - 5}
        style={{
          fontSize: 14,
          fontWeight: "bold" as const,
          textAnchor: "middle" as const,
          fill: "#111827",
        }}
      >
        {total.toLocaleString()}
      </Text>
      <Text
        x={centerX}
        y={centerY + 10}
        style={{ fontSize: 8, textAnchor: "middle" as const, fill: "#6b7280" }}
      >
        Total
      </Text>
    </Svg>
  );
};

// Simple Area Chart Component
interface AreaChartProps {
  data: { label: string; value: number }[];
  width?: number;
  height?: number;
  color?: string;
}

const SimpleAreaChart = ({
  data,
  width = 400,
  height = 150,
  color = "#3b82f6",
}: AreaChartProps) => {
  const maxValue = Math.max(...data.map((d) => d.value));
  const chartWidth = width - 60;
  const chartHeight = height - 40;

  const points = data
    .map((item, index) => {
      const x = 50 + (index * chartWidth) / (data.length - 1);
      const y = 20 + chartHeight - (item.value / maxValue) * chartHeight;
      return `${x},${y}`;
    })
    .join(" ");

  // Area path
  const firstX = 50;
  const lastX = 50 + chartWidth;
  const areaPath = `M ${firstX},${20 + chartHeight} L ${points
    .split(" ")
    .join(" L ")} L ${lastX},${20 + chartHeight} Z`;

  return (
    <Svg width={width} height={height}>
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <Line
          key={i}
          x1="50"
          y1={20 + chartHeight * (1 - ratio)}
          x2={width - 10}
          y2={20 + chartHeight * (1 - ratio)}
          stroke="#e5e7eb"
          strokeDasharray="2,2"
        />
      ))}
      {/* Area fill */}
      <Path d={areaPath} fill={color} fillOpacity={0.2} />
      {/* Line */}
      <Path
        d={`M ${points.split(" ").join(" L ")}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
      />
      {/* X-axis labels */}
      {data.map((item, index) => {
        const x = 50 + (index * chartWidth) / (data.length - 1);
        return (
          <Text
            key={index}
            x={x}
            y={height - 5}
            style={{
              fontSize: 7,
              textAnchor: "middle" as const,
              fill: "#6b7280",
            }}
          >
            {item.label}
          </Text>
        );
      })}
    </Svg>
  );
};

// Horizontal Bar Chart Component
interface HorizontalBarChartProps {
  data: { label: string; value: number }[];
  width?: number;
  barHeight?: number;
  barColor?: string;
}
const HorizontalBarChart = ({
  data,
  width = 400,
  barHeight = 20,
  barColor = "#8b5cf6",
}: HorizontalBarChartProps) => {
  const maxValue = Math.max(...data.map((d) => d.value));
  const chartWidth = width - 120;
  const height = data.length * (barHeight + 8) + 10;

  return (
    <Svg width={width} height={height}>
      {data.map((item, index) => {
        const barWidth = (item.value / maxValue) * chartWidth;
        const y = 5 + index * (barHeight + 8);
        const valueText = formatCurrency(item.value);
        const textFitsInside = barWidth > 250;

        return (
          <G key={index}>
            {/* Label */}
            <Text
              x={5}
              y={y + barHeight / 2 + 3}
              style={{ fontSize: 8, fill: "#4b5563" }}
            >
              {item.label.length > 12
                ? item.label.slice(0, 12) + "..."
                : item.label}
            </Text>
            {/* Bar */}
            <Rect
              x={100}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={barColor}
              rx={3}
            />
            {/* Value */}
            <Text
              x={textFitsInside ? 100 + barWidth - 5 : 105 + barWidth}
              y={y + barHeight / 2 + 3}
              textAnchor={textFitsInside ? "end" : "start"}
              style={{
                fontSize: 8,
                fill: textFitsInside ? "#ffffff" : "#6b7280",
              }}
            >
              {valueText}
            </Text>
          </G>
        );
      })}
    </Svg>
  );
};
// Page Footer Component
const PageFooter = ({ pageNumber }: { pageNumber: number }) => (
  <View style={styles.footer} fixed>
    <Text style={styles.footerText}>
      Generated on {new Date().toLocaleDateString()}
    </Text>
    <Text style={styles.pageNumber}>Page {pageNumber}</Text>
  </View>
);

// Legend Component
const Legend = ({ items }: { items: { label: string; color: string }[] }) => (
  <View
    style={{
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 10,
      gap: 16,
    }}
  >
    {items.map((item, index) => (
      <View key={index} style={{ flexDirection: "row", alignItems: "center" }}>
        <View
          style={{
            width: 10,
            height: 10,
            backgroundColor: item.color,
            borderRadius: 2,
            marginRight: 4,
          }}
        />
        <Text style={{ fontSize: 8, color: "#6b7280" }}>{item.label}</Text>
      </View>
    ))}
  </View>
);

// Main PDF Document
export const PDFDocument = ({ data, dateRange }: PDFDocumentProps) => {
  // Extract data with fallbacks
  const firstRowStats = data?.first_row_stats;
  const incomeStatement = data?.income_statement;
  const cashFlow = data?.cash_flow_summary;
  const accountSummaries = data?.account_summaries ?? [];
  const transactionStatusCounts = data?.transaction_status_counts ?? [];
  const topSpendingCategories = data?.top_spending_categories ?? [];
  const paymentMethodCounts = data?.payment_method_counts ?? [];
  const trends = data?.trends ?? [];
  const keyMetrics = data?.key_metrics;

  // Calculate totals
  const totalIncome = firstRowStats?.total_income ?? 0;
  const totalExpenses = firstRowStats?.total_expense ?? 0;
  const netProfit = firstRowStats?.net_profit ?? 0;
  const transactionCount = firstRowStats?.transactions_count ?? 0;

  const revenue = incomeStatement?.revenue ?? [];
  const expenses = incomeStatement?.expense ?? [];
  const netIncome = incomeStatement?.net_income ?? 0;

  const totalRevenue = revenue.reduce(
    (acc, curr) => acc + curr.total_amount,
    0
  );
  const totalExpense = expenses.reduce(
    (acc, curr) => acc + curr.total_amount,
    0
  );

  return (
    <Document>
      {/* Page 1: Cover & Summary */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Financial Report</Text>
          <Text style={styles.subtitle}>
            Overview of your financial performance
          </Text>
          <Text style={styles.dateText}>
            Report Period: {formatDateForDisplay(dateRange.from)} -{" "}
            {formatDateForDisplay(dateRange.to)}
          </Text>
        </View>

        {/* Summary Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Executive Summary</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardTitle}>Total Income</Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(totalIncome)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardTitle}>Total Expenses</Text>
              <Text style={styles.summaryCardValue}>
                {formatCurrency(totalExpenses)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardTitle}>Net Profit</Text>
              <Text
                style={[
                  styles.summaryCardValue,
                  netProfit >= 0
                    ? styles.positiveChange
                    : styles.negativeChange,
                ]}
              >
                {formatCurrency(netProfit)}
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryCardTitle}>Transactions</Text>
              <Text style={styles.summaryCardValue}>
                {transactionCount.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>
          <View style={styles.gridRow}>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Average Transaction Size</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(keyMetrics?.avg_transaction_size ?? 0)}
              </Text>
            </View>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Most Used Payment Method</Text>
              <Text style={styles.metricValue}>
                {keyMetrics?.most_used_payment_method?.payment_method ?? "N/A"}
              </Text>
            </View>
          </View>
          <View style={styles.gridRow}>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Failed Transactions</Text>
              <Text style={[styles.metricValue, { color: "#ef4444" }]}>
                {keyMetrics?.failed_transactions ?? 0}
              </Text>
            </View>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Top Spending Category</Text>
              <Text style={styles.metricValue}>
                {keyMetrics?.top_spending_category?.category ?? "N/A"}
              </Text>
            </View>
          </View>
        </View>

        <PageFooter pageNumber={1} />
      </Page>

      {/* Page 2: Income Statement */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Income Statement</Text>
          <Text style={styles.sectionDescription}>
            Revenue and expenses breakdown by category.
          </Text>

          {/* Revenue Table */}
          <Text style={{ fontSize: 12, fontWeight: "bold", marginBottom: 8 }}>
            Revenue
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>
                Category
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { flex: 1, textAlign: "right" },
                ]}
              >
                Amount
              </Text>
            </View>
            {revenue.map((item, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  {item.category}
                </Text>
                <Text
                  style={[styles.tableCell, { flex: 1, textAlign: "right" }]}
                >
                  {formatCurrency(item.total_amount)}
                </Text>
              </View>
            ))}
            <View
              style={[
                styles.tableRow,
                { backgroundColor: "#f3f4f6", borderBottomWidth: 0 },
              ]}
            >
              <Text style={[styles.tableCellBold, { flex: 2 }]}>
                Total Revenue
              </Text>
              <Text
                style={[styles.tableCellBold, { flex: 1, textAlign: "right" }]}
              >
                {formatCurrency(totalRevenue)}
              </Text>
            </View>
          </View>

          {/* Expenses Table */}
          <Text
            style={{
              fontSize: 12,
              fontWeight: "bold",
              marginBottom: 8,
              marginTop: 20,
            }}
          >
            Expenses
          </Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>
                Category
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { flex: 1, textAlign: "right" },
                ]}
              >
                Amount
              </Text>
            </View>
            {expenses.map((item, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  {item.category}
                </Text>
                <Text
                  style={[styles.tableCell, { flex: 1, textAlign: "right" }]}
                >
                  {formatCurrency(item.total_amount)}
                </Text>
              </View>
            ))}
            <View
              style={[
                styles.tableRow,
                { backgroundColor: "#f3f4f6", borderBottomWidth: 0 },
              ]}
            >
              <Text style={[styles.tableCellBold, { flex: 2 }]}>
                Total Expenses
              </Text>
              <Text
                style={[styles.tableCellBold, { flex: 1, textAlign: "right" }]}
              >
                {formatCurrency(totalExpense)}
              </Text>
            </View>
          </View>

          {/* Net Income */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 20,
              paddingTop: 12,
              borderTopWidth: 2,
              borderTopColor: "#111827",
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "bold" }}>Net Income</Text>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "bold",
                color: netIncome >= 0 ? "#10b981" : "#ef4444",
              }}
            >
              {formatCurrency(netIncome)}
            </Text>
          </View>
        </View>

        <PageFooter pageNumber={2} />
      </Page>

      {/* Page 3: Cash Flow */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cash Flow</Text>
          <Text style={styles.sectionDescription}>
            Cash flow summary and daily balance trend.
          </Text>

          <View style={styles.gridRow}>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Opening Balance</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(cashFlow?.starting_balance ?? 0)}
              </Text>
            </View>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Closing Balance</Text>
              <Text style={styles.metricValue}>
                {formatCurrency(cashFlow?.ending_balance ?? 0)}
              </Text>
            </View>
          </View>
          <View style={styles.gridRow}>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Total Deposits</Text>
              <Text style={[styles.metricValue, { color: "#10b981" }]}>
                +{formatCurrency(cashFlow?.total_deposits ?? 0)}
              </Text>
            </View>
            <View style={[styles.metricCard, styles.gridCol2]}>
              <Text style={styles.metricLabel}>Total Withdrawals</Text>
              <Text style={[styles.metricValue, { color: "#ef4444" }]}>
                -{formatCurrency(cashFlow?.total_withdrawals ?? 0)}
              </Text>
            </View>
          </View>

          {cashFlow?.chart_data && cashFlow.chart_data.length > 0 && (
            <>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "bold",
                  marginTop: 20,
                  marginBottom: 12,
                }}
              >
                Daily Balance Trend
              </Text>
              <View style={styles.chartContainer}>
                <SimpleAreaChart
                  data={cashFlow.chart_data.map((d) => ({
                    label: formatChartDate(d.date),
                    value: d.balance,
                  }))}
                  width={500}
                  height={180}
                  color="#3b82f6"
                />
              </View>
            </>
          )}
        </View>

        <PageFooter pageNumber={3} />
      </Page>

      {/* Page 4: Trends */}
      {trends.length > 0 && (
        <Page size="A4" style={styles.page}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Deposits vs Withdrawals Trend
            </Text>
            <Text style={styles.sectionDescription}>
              Comparison over the reporting period.
            </Text>
            <View style={styles.chartContainer}>
              <SimpleLineChart
                data={trends.map((d) => ({
                  label: formatChartMonth(d.month),
                  values: [
                    { key: "deposits", value: d.deposits },
                    { key: "withdrawals", value: d.withdrawals },
                  ],
                }))}
                width={500}
                height={250}
                colors={["#10b981", "#ef4444"]}
              />
              <Legend
                items={[
                  { label: "Deposits", color: "#10b981" },
                  { label: "Withdrawals", color: "#ef4444" },
                ]}
              />
            </View>
          </View>

          <PageFooter pageNumber={4} />
        </Page>
      )}

      {/* Page 5: Account Summary */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Summary</Text>
          <Text style={styles.sectionDescription}>
            Current balance and transaction count per account.
          </Text>

          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderCell, { flex: 2 }]}>
                Account Name
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { flex: 1, textAlign: "right" },
                ]}
              >
                Balance
              </Text>
              <Text
                style={[
                  styles.tableHeaderCell,
                  { flex: 1, textAlign: "right" },
                ]}
              >
                Transactions
              </Text>
            </View>
            {accountSummaries.map((account, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, { flex: 2 }]}>
                  {account.account_name}
                </Text>
                <Text
                  style={[styles.tableCell, { flex: 1, textAlign: "right" }]}
                >
                  {formatCurrency(account.balance)}
                </Text>
                <Text
                  style={[styles.tableCell, { flex: 1, textAlign: "right" }]}
                >
                  {account.total_transactions}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <PageFooter pageNumber={trends.length > 0 ? 5 : 4} />
      </Page>

      {/* Page 6: Transaction Analysis */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Transaction Analysis</Text>

          <View style={styles.gridRow}>
            {/* Status Distribution */}
            <View style={styles.gridCol2}>
              <Text
                style={{ fontSize: 12, fontWeight: "bold", marginBottom: 12 }}
              >
                Status Distribution
              </Text>
              {transactionStatusCounts.length > 0 && (
                <View style={{ alignItems: "center" }}>
                  <SimplePieChart
                    data={transactionStatusCounts.map((d) => ({
                      label: d.status,
                      value: d.count,
                      color:
                        d.status === "completed"
                          ? "#10b981"
                          : d.status === "pending"
                          ? "#f59e0b"
                          : "#ef4444",
                    }))}
                    width={200}
                    height={200}
                  />
                  <Legend
                    items={[
                      { label: "Completed", color: "#10b981" },
                      { label: "Pending", color: "#f59e0b" },
                      { label: "Failed", color: "#ef4444" },
                    ]}
                  />
                </View>
              )}
            </View>

            {/* Payment Methods */}
            <View style={styles.gridCol2}>
              <Text
                style={{ fontSize: 12, fontWeight: "bold", marginBottom: 12 }}
              >
                Payment Methods
              </Text>
              {paymentMethodCounts.length > 0 && (
                <View style={styles.chartContainer}>
                  <SimpleBarChart
                    data={paymentMethodCounts.map((d) => ({
                      label: d.payment_method,
                      value: d.count,
                    }))}
                    width={250}
                    height={180}
                    barColor="#6366f1"
                  />
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Spending Categories */}
        {topSpendingCategories.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Spending Categories</Text>
            <Text style={styles.sectionDescription}>
              Expenses broken down by category.
            </Text>
            <View style={styles.chartContainer}>
              <HorizontalBarChart
                data={topSpendingCategories.map((d) => ({
                  label: d.category,
                  value: d.total_amount,
                }))}
                width={500}
                barHeight={18}
                barColor="#8b5cf6"
              />
            </View>
          </View>
        )}

        <PageFooter pageNumber={trends.length > 0 ? 6 : 5} />
      </Page>
    </Document>
  );
};

export default PDFDocument;
