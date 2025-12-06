import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type { AccountTransactionSummarySchema } from "@/client";

interface AccountSummaryCardProps {
  data?: AccountTransactionSummarySchema[];
}

export function AccountSummaryCard({ data }: AccountSummaryCardProps) {
  const accounts = data ?? [];
  console.log(accounts);
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Account Summary</CardTitle>
        <CardDescription>
          Current balance and transaction count per account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <ScrollArea className="h-0 min-h-full px-2" showShadows>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account Name</TableHead>
                <TableHead className="text-left">Balance</TableHead>
                <TableHead className="text-left">Transactions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="pr-2">
              {accounts.length > 0 ? (
                accounts.map((account) => (
                  <TableRow key={account.account_id}>
                    <TableCell className="font-medium">
                      {account.account_name}
                    </TableCell>
                    <TableCell className="text-left">
                      {formatCurrency(account.balance)}
                    </TableCell>
                    <TableCell className="text-left">
                      {account.total_transactions}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground"
                  >
                    No account data available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
