import { ChartConfig } from "@/components/ui/chart";

// Revenue and expense data by month
export const revenueData = [
    { month: "Jan", revenue: 45000, expenses: 32000 },
    { month: "Feb", revenue: 52000, expenses: 35000 },
    { month: "Mar", revenue: 48000, expenses: 33000 },
    { month: "Apr", revenue: 61000, expenses: 38000 },
    { month: "May", revenue: 55000, expenses: 36000 },
    { month: "Jun", revenue: 67000, expenses: 42000 },
];

// Revenue breakdown by category
export const revenueByCategoryData = [
    { category: "Product Sales", amount: 145000 },
    { category: "Service Revenue", amount: 98000 },
    { category: "Consulting Fees", amount: 52000 },
    { category: "License Fees", amount: 33000 },
];

// Expense breakdown by category
export const expenseByCategoryData = [
    { category: "Salaries & Wages", amount: 95000 },
    { category: "Operations", amount: 42000 },
    { category: "Marketing", amount: 28000 },
    { category: "Software & Tools", amount: 18000 },
    { category: "Utilities", amount: 12000 },
    { category: "Miscellaneous", amount: 8000 },
    { category: "Credit Card", amount: 95000 },
    { category: "Debit Card", amount: 42000 },
    { category: "Cash", amount: 28000 },
    { category: "Bank Transfer", amount: 18000 },
    { category: "eSewa", amount: 12000 },
    { category: "Khalti", amount: 8000 },
];

// Transaction status distribution
export const transactionStatusData = [
    { status: "completed", count: 456, fill: "var(--color-completed)" },
    { status: "pending", count: 89, fill: "var(--color-pending)" },
    { status: "failed", count: 23, fill: "var(--color-failed)" },
];

// Payment method distribution
export const paymentMethodData = [
    { method: "Bank Transfer", count: 234 },
    { method: "Cash", count: 156 },
    { method: "eSewa", count: 89 },
    { method: "Khalti", count: 67 },
    { method: "Fonepay", count: 45 },
    { method: "Other", count: 23 },
];

// Daily balance trend data
export const dailyBalanceTrendData = [
    { date: "nov 20", balance: 125000 },
    { date: "nov 21", balance: 142000 },
    { date: "nov 22", balance: 138000 },
    { date: "nov 23", balance: 165000 },
    { date: "nov 24", balance: 158000 },
    { date: "nov 25", balance: 178000 },
    { date: "nov 26", balance: 195000 },
    { date: "nov 27", balance: 212000 },
    { date: "nov 28", balance: 229000 },
    { date: "nov 29", balance: 246000 },
    { date: "nov 30", balance: 263000 },
    { date: "dec 01", balance: 280000 },
    { date: "dec 02", balance: 297000 },
    { date: "dec 03", balance: 314000 },
    { date: "dec 04", balance: 331000 },
    { date: "dec 05", balance: 348000 },
    { date: "dec 06", balance: 365000 },
    { date: "dec 07", balance: 382000 },
    { date: "dec 08", balance: 399000 },
    { date: "dec 09", balance: 416000 },
    { date: "dec 10", balance: 433000 },
    { date: "dec 11", balance: 450000 },
    { date: "dec 12", balance: 467000 },
    { date: "dec 13", balance: 484000 },
    { date: "dec 14", balance: 501000 },
    { date: "dec 15", balance: 518000 },
    { date: "dec 16", balance: 535000 },
    { date: "dec 17", balance: 552000 },
    { date: "dec 18", balance: 569000 },
    { date: "dec 19", balance: 586000 },
    { date: "dec 20", balance: 603000 },
    { date: "dec 21", balance: 620000 },
    { date: "dec 22", balance: 637000 },
    { date: "dec 23", balance: 654000 },
    { date: "dec 24", balance: 671000 },
    { date: "dec 25", balance: 688000 },
    { date: "dec 26", balance: 705000 },
    { date: "dec 27", balance: 722000 },
    { date: "dec 28", balance: 739000 },
    { date: "dec 29", balance: 756000 },
    { date: "dec 30", balance: 773000 },
    { date: "dec 31", balance: 790000 },
];

// Account summary data
export const accountSummaryData = [
    { id: 1, name: "Main Operating Account", balance: 125000, transactionCount: 234 },
    { id: 2, name: "Savings Account", balance: 85000, transactionCount: 45 },
    { id: 3, name: "Petty Cash", balance: 15000, transactionCount: 156 },
    { id: 4, name: "Investment Account", balance: 210000, transactionCount: 12 },
    { id: 5, name: "Payroll Account", balance: 45000, transactionCount: 67 },
    { id: 6, name: "Main Operating Account", balance: 125000, transactionCount: 234 },
    { id: 7, name: "Savings Account", balance: 85000, transactionCount: 45 },
    { id: 8, name: "Petty Cash", balance: 15000, transactionCount: 156 },
    { id: 9, name: "Investment Account", balance: 210000, transactionCount: 12 },
    { id: 10, name: "Payroll Account", balance: 45000, transactionCount: 67 },
    { id: 11, name: "Main Operating Account", balance: 125000, transactionCount: 234 },
    { id: 12, name: "Savings Account", balance: 85000, transactionCount: 45 },
    { id: 13, name: "Petty Cash", balance: 15000, transactionCount: 156 },
    { id: 14, name: "Investment Account", balance: 210000, transactionCount: 12 },
    { id: 15, name: "Payroll Account", balance: 45000, transactionCount: 67 },
];

// Monthly deposits vs withdrawals trend
export const depositsWithdrawalsTrendData = [
    { month: "Jul", deposits: 45000, withdrawals: 32000 },
    { month: "Aug", deposits: 52000, withdrawals: 38000 },
    { month: "Sep", deposits: 48000, withdrawals: 35000 },
    { month: "Oct", deposits: 61000, withdrawals: 42000 },
    { month: "Nov", deposits: 55000, withdrawals: 39000 },
    { month: "Dec", deposits: 67000, withdrawals: 45000 },
];

// Key metrics
export const keyMetricsData = {
    avgTransactionSize: 12450,
    mostUsedPaymentMethod: "Bank Transfer",
    failedTransactionPercent: 4.05,
    topSpendingCategory: "Salaries & Wages",
};

// Cash flow summary
export const cashFlowSummary = {
    openingBalance: 125000,
    totalDeposits: 328000,
    totalWithdrawals: 216000,
    closingBalance: 237000,
};

// Chart configurations
export const profitLossConfig = {
    revenue: {
        label: "Revenue",
        color: "var(--chart-1)",
    },
    expenses: {
        label: "Expenses",
        color: "var(--chart-2)",
    },
} satisfies ChartConfig;

export const transactionStatusConfig = {
    count: {
        label: "Transactions",
    },
    completed: {
        label: "Completed",
        color: "hsl(142, 76%, 36%)",
    },
    pending: {
        label: "Pending",
        color: "hsl(45, 93%, 47%)",
    },
    failed: {
        label: "Failed",
        color: "hsl(0, 84%, 60%)",
    },
} satisfies ChartConfig;

export const paymentMethodConfig = {
    count: {
        label: "Count",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

export const balanceTrendConfig = {
    balance: {
        label: "Balance",
        color: "var(--chart-1)",
    },
} satisfies ChartConfig;

export const depositsWithdrawalsConfig = {
    deposits: {
        label: "Deposits",
        color: "hsl(142, 76%, 36%)",
    },
    withdrawals: {
        label: "Withdrawals",
        color: "hsl(0, 84%, 60%)",
    },
} satisfies ChartConfig;

// Legacy exports for backwards compatibility
export const categoryData = [
    { name: "Sales", value: 145000 },
    { name: "Services", value: 98000 },
    { name: "Products", value: 75000 },
    { name: "Consulting", value: 52000 },
];

export const cashFlowData = [
    { month: "Jan", inflow: 45000, outflow: 32000 },
    { month: "Feb", inflow: 52000, outflow: 35000 },
    { month: "Mar", inflow: 48000, outflow: 33000 },
    { month: "Apr", inflow: 61000, outflow: 38000 },
    { month: "May", inflow: 55000, outflow: 36000 },
    { month: "Jun", inflow: 67000, outflow: 42000 },
];

export const accountsData = [
    { account: "Cash", balance: 125000 },
    { account: "Savings", balance: 85000 },
    { account: "Investment", balance: 210000 },
    { account: "Operating", balance: 45000 },
];

export const cashFlowConfig = {
    inflow: {
        label: "Inflow",
        color: "var(--chart-3)",
    },
    outflow: {
        label: "Outflow",
        color: "var(--chart-4)",
    },
} satisfies ChartConfig;

export const categoryConfig = {
    sales: {
        label: "Sales",
        color: "var(--chart-1)",
    },
    services: {
        label: "Services",
        color: "var(--chart-2)",
    },
    products: {
        label: "Products",
        color: "var(--chart-3)",
    },
    consulting: {
        label: "Consulting",
        color: "var(--chart-4)",
    },
} satisfies ChartConfig;

export const accountsConfig = {
    balance: {
        label: "Balance",
        color: "var(--chart-5)",
    },
} satisfies ChartConfig;
