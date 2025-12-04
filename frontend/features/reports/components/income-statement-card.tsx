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
import { revenueByCategoryData, expenseByCategoryData } from "../data";
import { formatCurrency } from "@/lib/utils";

export function IncomeStatementCard() {
  const totalRevenue = revenueByCategoryData.reduce(
    (acc, curr) => acc + curr.amount,
    0
  );
  const totalExpenses = expenseByCategoryData.reduce(
    (acc, curr) => acc + curr.amount,
    0
  );
  const netIncome = totalRevenue - totalExpenses;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Income Statement</CardTitle>
        <CardDescription>
          Revenue and expenses breakdown by category.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Revenue</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByCategoryData.map((item) => (
                    <TableRow key={item.category}>
                      <TableCell>{item.category}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold">
                    <TableCell>Total Revenue</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalRevenue)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Expenses</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenseByCategoryData.map((item) => (
                    <TableRow key={item.category}>
                      <TableCell>{item.category}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold">
                    <TableCell>Total Expenses</TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(totalExpenses)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>
        </ScrollArea>

        <div className="flex items-center justify-between pt-4 border-t mt-4">
          <span className="text-lg font-bold">Net Income</span>
          <span
            className={`text-lg font-bold ${
              netIncome >= 0 ? "text-emerald-500" : "text-rose-500"
            }`}
          >
            {formatCurrency(netIncome)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
