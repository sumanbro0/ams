export type Transaction = {
    id: string;
    type: "Income" | "Expense" | "Transfer";
    amount: number;
    category: string;
    account: string;
    description: string;
    createdBy: string;
    createdAt: string;
    priority: "High" | "Medium" | "Low";
};

export const mockTransactions: Transaction[] = [
    {
        id: "TXN001",
        type: "Expense",
        amount: 5000,
        category: "Office Equipment",
        account: "Business Checking",
        description: "New laptops for development team",
        createdBy: "John Doe",
        createdAt: "2024-01-15",
        priority: "High",
    },
    {
        id: "TXN002",
        type: "Income",
        amount: 15000,
        category: "Client Payment",
        account: "Business Savings",
        description: "Q4 2023 project payment from Acme Corp",
        createdBy: "Jane Smith",
        createdAt: "2024-01-14",
        priority: "Medium",
    },
    {
        id: "TXN003",
        type: "Expense",
        amount: 1200,
        category: "Marketing",
        account: "Marketing Account",
        description: "Social media advertising campaign",
        createdBy: "Mike Johnson",
        createdAt: "2024-01-13",
        priority: "Low",
    },
    {
        id: "TXN004",
        type: "Transfer",
        amount: 10000,
        category: "Internal Transfer",
        account: "Business Checking → Savings",
        description: "Monthly savings transfer",
        createdBy: "Sarah Wilson",
        createdAt: "2024-01-12",
        priority: "Medium",
    },
];
