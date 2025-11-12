"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Pencil,
  Trash2,
  Power,
  PowerOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AccountDialog } from "@/components/account-dialog";

type AccountType = "asset" | "liability" | "income" | "expense";

type Account = {
  id: string;
  account_name: string;
  account_number: string;
  account_type: AccountType;
  category: string;
  balance: number;
  is_active: boolean;
};

// Mock data
const mockAccounts: Account[] = [
  {
    id: "1",
    account_name: "Cash on Hand",
    account_number: "ACC-1001",
    account_type: "asset",
    category: "Current Assets",
    balance: 15000,
    is_active: true,
  },
  {
    id: "2",
    account_name: "Business Checking",
    account_number: "ACC-1002",
    account_type: "asset",
    category: "Current Assets",
    balance: 45250.75,
    is_active: true,
  },
  {
    id: "3",
    account_name: "Accounts Receivable",
    account_number: "ACC-1003",
    account_type: "asset",
    category: "Current Assets",
    balance: 8500,
    is_active: true,
  },
  {
    id: "4",
    account_name: "Credit Card",
    account_number: "ACC-2001",
    account_type: "liability",
    category: "Current Liabilities",
    balance: -2500,
    is_active: true,
  },
  {
    id: "5",
    account_name: "Accounts Payable",
    account_number: "ACC-2002",
    account_type: "liability",
    category: "Current Liabilities",
    balance: -5000,
    is_active: true,
  },
  {
    id: "6",
    account_name: "Sales Revenue",
    account_number: "ACC-3001",
    account_type: "income",
    category: "Operating Revenue",
    balance: 125000,
    is_active: true,
  },
  {
    id: "7",
    account_name: "Service Revenue",
    account_number: "ACC-3002",
    account_type: "income",
    category: "Operating Revenue",
    balance: 45000,
    is_active: true,
  },
  {
    id: "8",
    account_name: "Rent Expense",
    account_number: "ACC-4001",
    account_type: "expense",
    category: "Operating Expenses",
    balance: -3500,
    is_active: true,
  },
  {
    id: "9",
    account_name: "Utilities",
    account_number: "ACC-4002",
    account_type: "expense",
    category: "Operating Expenses",
    balance: -850,
    is_active: true,
  },
  {
    id: "10",
    account_name: "Salaries",
    account_number: "ACC-4003",
    account_type: "expense",
    category: "Operating Expenses",
    balance: -12000,
    is_active: false,
  },
];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>(mockAccounts);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  // Filter accounts based on search and filters
  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch =
      account.account_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.account_number
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      account.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType =
      filterType === "all" || account.account_type === filterType;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && account.is_active) ||
      (filterStatus === "inactive" && !account.is_active);

    return matchesSearch && matchesType && matchesStatus;
  });

  const handleAddAccount = () => {
    setEditingAccount(null);
    setIsDialogOpen(true);
  };

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setIsDialogOpen(true);
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts(accounts.filter((acc) => acc.id !== id));
  };

  const handleToggleActive = (id: string) => {
    setAccounts(
      accounts.map((acc) =>
        acc.id === id ? { ...acc, is_active: !acc.is_active } : acc
      )
    );
  };

  const handleSaveAccount = (account: Account) => {
    if (editingAccount) {
      // Update existing account
      setAccounts(
        accounts.map((acc) => (acc.id === account.id ? account : acc))
      );
    } else {
      // Add new account
      setAccounts([...accounts, { ...account, id: Date.now().toString() }]);
    }
  };

  const getAccountTypeBadge = (type: AccountType) => {
    const variants: Record<
      AccountType,
      "default" | "secondary" | "outline" | "destructive"
    > = {
      asset: "default",
      liability: "destructive",
      income: "secondary",
      expense: "outline",
    };
    return (
      <Badge variant={variants[type]} className="capitalize">
        {type}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground lg:text-4xl">
          Accounts
        </h1>
        <p className="mt-2 text-muted-foreground">
          Manage your chart of accounts and track financial records
        </p>
      </div>

      {/* Filters and Actions */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search accounts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Type Filter */}
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Account Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="asset">Asset</SelectItem>
              <SelectItem value="liability">Liability</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>

          {/* Status Filter */}
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Add Button */}
        <Button onClick={handleAddAccount} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Account
        </Button>
      </div>

      {/* Results count */}
      <div className="mb-4 text-sm text-muted-foreground">
        Showing {filteredAccounts.length} of {accounts.length} accounts
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Account Number</TableHead>
              <TableHead>Account Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAccounts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  No accounts found. Try adjusting your filters or create a new
                  account.
                </TableCell>
              </TableRow>
            ) : (
              filteredAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-mono text-sm">
                    {account.account_number}
                  </TableCell>
                  <TableCell className="font-medium">
                    {account.account_name}
                  </TableCell>
                  <TableCell>
                    {getAccountTypeBadge(account.account_type)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {account.category}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    <span
                      className={
                        account.balance >= 0
                          ? "text-foreground"
                          : "text-destructive"
                      }
                    >
                      {formatCurrency(account.balance)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {account.is_active ? (
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-sm">Active</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          Inactive
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleEditAccount(account)}
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleActive(account.id)}
                        >
                          {account.is_active ? (
                            <>
                              <PowerOff className="mr-2 h-4 w-4" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <Power className="mr-2 h-4 w-4" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDeleteAccount(account.id)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Assets</div>
          <div className="mt-2 text-2xl font-semibold">
            {formatCurrency(
              accounts
                .filter((a) => a.account_type === "asset")
                .reduce((sum, a) => sum + a.balance, 0)
            )}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Liabilities</div>
          <div className="mt-2 text-2xl font-semibold text-destructive">
            {formatCurrency(
              Math.abs(
                accounts
                  .filter((a) => a.account_type === "liability")
                  .reduce((sum, a) => sum + a.balance, 0)
              )
            )}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Income</div>
          <div className="mt-2 text-2xl font-semibold">
            {formatCurrency(
              accounts
                .filter((a) => a.account_type === "income")
                .reduce((sum, a) => sum + a.balance, 0)
            )}
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="text-sm text-muted-foreground">Total Expenses</div>
          <div className="mt-2 text-2xl font-semibold text-destructive">
            {formatCurrency(
              Math.abs(
                accounts
                  .filter((a) => a.account_type === "expense")
                  .reduce((sum, a) => sum + a.balance, 0)
              )
            )}
          </div>
        </div>
      </div>

      {/* Dialog */}
      <AccountDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        account={editingAccount}
        onSave={handleSaveAccount}
      />
    </>
  );
}
