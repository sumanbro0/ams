import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Transaction } from "../data";

interface ApprovalsTableProps {
  transactions: Transaction[];
  onViewTransaction: (transaction: Transaction) => void;
}

export function ApprovalsTable({
  transactions,
  onViewTransaction,
}: ApprovalsTableProps) {
  return (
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
          {transactions.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={9}
                className="text-center text-muted-foreground"
              >
                No pending transactions found
              </TableCell>
            </TableRow>
          ) : (
            transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-medium">{transaction.id}</TableCell>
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
                    onClick={() => onViewTransaction(transaction)}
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
  );
}
