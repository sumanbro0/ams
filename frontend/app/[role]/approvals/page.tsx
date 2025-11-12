"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Eye, AlertCircle } from "lucide-react";
import { ApproveRejectModal } from "@/features/transactions/components/approve-reject-modal";

type Transaction = {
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

const mockTransactions: Transaction[] = [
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

export default function ApprovalsPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(mockTransactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.description
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      transaction.createdBy.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === "all" || transaction.type === filterType;
    const matchesPriority =
      filterPriority === "all" || transaction.priority === filterPriority;

    return matchesSearch && matchesType && matchesPriority;
  });

  const handleViewTransaction = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleApprove = (transactionId: string, comment: string) => {
    console.log(
      "[v0] Approved transaction:",
      transactionId,
      "Comment:",
      comment
    );
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
    setIsModalOpen(false);
  };

  const handleReject = (transactionId: string, comment: string) => {
    console.log(
      "[v0] Rejected transaction:",
      transactionId,
      "Comment:",
      comment
    );
    setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
    setIsModalOpen(false);
  };

  const pendingCount = transactions.length;
  const highPriorityCount = transactions.filter(
    (t) => t.priority === "High"
  ).length;

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Transaction Approvals
          </h1>
          <p className="text-muted-foreground">
            Review and approve pending transactions
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Approvals
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
            <p className="text-xs text-muted-foreground">
              Transactions awaiting review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{highPriorityCount}</div>
            <p className="text-xs text-muted-foreground">
              Require immediate attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Transactions</CardTitle>
          <CardDescription>
            Review and approve or reject pending transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by ID, description, or creator..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Income">Income</SelectItem>
                <SelectItem value="Expense">Expense</SelectItem>
                <SelectItem value="Transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center text-muted-foreground"
                    >
                      No pending transactions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">
                        {transaction.id}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            transaction.type === "Income"
                              ? "default"
                              : transaction.type === "Expense"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {transaction.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        ${transaction.amount.toLocaleString()}
                      </TableCell>
                      <TableCell>{transaction.category}</TableCell>
                      <TableCell className="max-w-[150px] truncate">
                        {transaction.account}
                      </TableCell>
                      <TableCell>{transaction.createdBy}</TableCell>
                      <TableCell>{transaction.createdAt}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            transaction.priority === "High"
                              ? "destructive"
                              : transaction.priority === "Medium"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {transaction.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewTransaction(transaction)}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Review
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Approve/Reject Modal */}
      {selectedTransaction && (
        <ApproveRejectModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          transaction={selectedTransaction}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}
    </>
  );
}
