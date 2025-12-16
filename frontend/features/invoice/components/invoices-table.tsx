import {
  AlertCircle,
  CheckCircle,
  Download,
  FileText,
  MoreHorizontal,
  Send,
  Trash2,
  X,
} from "lucide-react";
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
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { InvoiceStatusBadge } from "./invoice-status-badge";
import { formatCurrency } from "@/lib/utils";
import { InvoiceOutSchema } from "@/client";
import { usePermissionCheck } from "@/hooks/use-permissions";
import { downloadInvoicePDF } from "../utils/pdf-download";
import { toast } from "sonner";

export type InvoicesTableProps = {
  invoices: InvoiceOutSchema[];
  onEdit: (invoice: InvoiceOutSchema) => void;
  onSendReminder: (invoice: InvoiceOutSchema) => void;
  onMarkAsPaid: (invoice: InvoiceOutSchema) => void;
  onCancel: (invoice: InvoiceOutSchema) => void;
  onDelete: (invoice: InvoiceOutSchema) => void;
};

export function InvoicesTable({
  invoices,
  onEdit,
  onSendReminder,
  onMarkAsPaid,
  onCancel,
  onDelete,
}: InvoicesTableProps) {
  const { hasPermission } = usePermissionCheck();
  const canEdit =
    hasPermission("billing.change_invoice") || hasPermission("change_invoice");
  const canDelete =
    hasPermission("billing.delete_invoice") || hasPermission("delete_invoice");
  const hasResults = invoices.length > 0;

  return (
    <ScrollArea className="w-full">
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
                      title={invoice.invoice_number}
                    >
                      {invoice.invoice_number}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 font-semibold text-foreground">
                    <span
                      className="block max-w-[180px] truncate"
                      title={invoice.customer_name}
                    >
                      {invoice.customer_name}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {new Date(invoice.issue_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4 text-muted-foreground">
                    {new Date(invoice.due_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-4 font-mono">
                    {formatCurrency(Number(invoice.total))}
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex items-center gap-2">
                      <InvoiceStatusBadge
                        status={invoice.is_overdue ? "overdue" : invoice.status}
                        isReminderSent={
                          invoice.status === "sent" && invoice.is_overdue
                        }
                      />
                    </div>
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

                        {/* Download PDF - available for all invoices */}
                        <DropdownMenuItem
                          onClick={async () => {
                            try {
                              await downloadInvoicePDF(invoice);
                              toast.success(
                                "Invoice PDF downloaded successfully"
                              );
                            } catch (error) {
                              toast.error(
                                error instanceof Error
                                  ? error.message
                                  : "Failed to download invoice PDF"
                              );
                            }
                          }}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {/* Edit is always available except for paid/cancelled */}
                        {canEdit &&
                          invoice.status !== "paid" &&
                          invoice.status !== "cancelled" && (
                            <DropdownMenuItem onClick={() => onEdit(invoice)}>
                              <FileText className="mr-2 h-4 w-4" />
                              Edit Invoice
                            </DropdownMenuItem>
                          )}

                        {/* Send Reminder - only for sent or overdue invoices */}
                        {canEdit &&
                          invoice.status !== "paid" &&
                          invoice.status !== "cancelled" && (
                            <DropdownMenuItem
                              onClick={() => onSendReminder(invoice)}
                            >
                              <Send className="mr-2 h-4 w-4" />
                              Send Reminder
                            </DropdownMenuItem>
                          )}

                        {/* Mark as Paid - only for sent or overdue invoices */}
                        {canEdit &&
                          invoice.status !== "paid" &&
                          invoice.status !== "cancelled" && (
                            <DropdownMenuItem
                              onClick={() => onMarkAsPaid(invoice)}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Mark as Paid
                            </DropdownMenuItem>
                          )}

                        {/* Separator before destructive actions */}
                        {canEdit &&
                          invoice.status !== "paid" &&
                          invoice.status !== "cancelled" &&
                          canDelete && <DropdownMenuSeparator />}

                        {/* Cancel Invoice - not available for already cancelled or paid */}
                        {canEdit &&
                          invoice.status !== "cancelled" &&
                          invoice.status !== "paid" && (
                            <DropdownMenuItem
                              onClick={() => onCancel(invoice)}
                              className="text-destructive focus:text-destructive"
                            >
                              <X className="mr-2 h-4 w-4" />
                              Cancel Invoice
                            </DropdownMenuItem>
                          )}

                        {/* Delete is always available */}
                        {canDelete && (
                          <DropdownMenuItem
                            onClick={() => onDelete(invoice)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Invoice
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
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
