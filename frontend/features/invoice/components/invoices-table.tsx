import { FileText, MoreHorizontal, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { InvoiceStatusBadge } from "./invoice-status-badge";
import { cn } from "@/lib/utils";
import { Invoice, InvoiceItem } from "../types";

export type InvoicesTableProps = {
  invoices: Invoice[];
  onEdit: (invoice: Invoice) => void;
  onSendReminder: (invoice: Invoice) => void;
};

export function InvoicesTable({
  invoices,
  onEdit,
  onSendReminder,
}: InvoicesTableProps) {
  const hasResults = invoices.length > 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <ScrollArea className="w-full overflow-auto">
      <div className="min-w-[720px]">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px] pl-4">Invoice #</TableHead>
              <TableHead className="w-[180px]">Customer</TableHead>
              <TableHead className="w-[120px]">Issue Date</TableHead>
              <TableHead className="w-[120px]">Due Date</TableHead>
              <TableHead className="w-[120px]">Amount</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="w-[60px] pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!hasResults ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-80 text-center text-muted-foreground"
                >
                  No invoices found. Try adjusting your filters or create a new
                  invoice.
                </TableCell>
              </TableRow>
            ) : (
              invoices.map((invoice) => (
                <TableRow key={invoice.id} className="text-sm">
                  <TableCell className="py-4 pl-4 font-mono text-xs">
                    <span
                      className="block max-w-[120px] truncate"
                      title={invoice.invoiceNumber}
                    >
                      {invoice.invoiceNumber}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 font-semibold text-foreground">
                    <span
                      className="block max-w-[180px] truncate"
                      title={invoice.customerName}
                    >
                      {invoice.customerName}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {new Date(invoice.issueDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {new Date(invoice.dueDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4 font-mono">
                    {formatCurrency(invoice.total)}
                  </TableCell>
                  <TableCell className="py-4">
                    <InvoiceStatusBadge status={invoice.status} />
                  </TableCell>
                  <TableCell className="py-4 pr-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onEdit(invoice)}>
                          <FileText className="mr-2 h-4 w-4" />
                          Edit Invoice
                        </DropdownMenuItem>
                        {(invoice.status === "sent" ||
                          invoice.status === "overdue") && (
                          <DropdownMenuItem
                            onClick={() => onSendReminder(invoice)}
                          >
                            <Send className="mr-2 h-4 w-4" />
                            Send Reminder
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </ScrollArea>
  );
}
