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
import { accountSummaryData } from "../data";
import { formatCurrency } from "@/lib/utils";

export function AccountSummaryCard() {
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
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="text-right">Transactions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="pr-2">
              {accountSummaryData.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(account.balance)}
                  </TableCell>
                  <TableCell className="text-right">
                    {account.transactionCount}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
