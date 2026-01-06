import { useState } from "react";
import {
  CheckCircle,
  Download,
  FileText,
  MoreHorizontal,
  Trash2,
  XCircle,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { BillStatusBadge } from "./bill-status-badge";
import { cn, formatCurrency } from "@/lib/utils";
import { BillSchema } from "@/client";
import { useDeleteBillMutation, useMarkBillAsUnpaidMutation } from "../use-api";
import { downloadBillPDF } from "../utils/pdf-download";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { usePermissionCheck } from "@/hooks/use-permissions";

export type BillsTableProps = {
  bills: BillSchema[];
  onEdit: (bill: BillSchema) => void;
  onMarkAsPaid: (bill: BillSchema) => void;
};

export function BillsTable({ bills, onEdit, onMarkAsPaid }: BillsTableProps) {
  const { hasPermission } = usePermissionCheck();
  const canEdit =
    hasPermission("billing.change_bill") || hasPermission("change_bill");
  const canDelete =
    hasPermission("billing.delete_bill") || hasPermission("delete_bill");
  const hasResults = bills.length > 0;
  const deleteMutation = useDeleteBillMutation();
  const markAsUnpaidMutation = useMarkBillAsUnpaidMutation();
  const [busyBillId, setBusyBillId] = useState<number | null>(null);

  // Confirmation dialog states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [unpaidConfirmOpen, setUnpaidConfirmOpen] = useState(false);
  const [selectedBill, setSelectedBill] = useState<BillSchema | null>(null);

  const handleDeleteClick = (bill: BillSchema) => {
    setSelectedBill(bill);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!selectedBill) return;

    setBusyBillId(selectedBill.id);
    deleteMutation.mutate(selectedBill.id, {
      onSuccess: () => {
        toast.success("Bill deleted successfully");
        setDeleteConfirmOpen(false);
        setSelectedBill(null);
      },
      onError: () => {
        toast.error("Failed to delete bill");
      },
      onSettled: () => {
        setBusyBillId(null);
      },
    });
  };

  const handleMarkAsUnpaidClick = (bill: BillSchema) => {
    setSelectedBill(bill);
    setUnpaidConfirmOpen(true);
  };

  const handleMarkAsUnpaidConfirm = () => {
    if (!selectedBill) return;

    setBusyBillId(selectedBill.id);
    markAsUnpaidMutation.mutate(selectedBill.id, {
      onSuccess: () => {
        toast.success("Bill marked as unpaid successfully");
        setUnpaidConfirmOpen(false);
        setSelectedBill(null);
      },
      onError: () => {
        toast.error("Failed to mark bill as unpaid");
      },
      onSettled: () => {
        setBusyBillId(null);
      },
    });
  };

  return (
    <>
      <ScrollArea className="w-full overflow-auto">
        <div className="min-w-[720px]">
          <Table className="text-sm">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px] pl-4">Bill Number</TableHead>
                <TableHead className="w-[180px]">Vendor</TableHead>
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
                    No bills found. Try adjusting your filters or create a new
                    bill.
                  </TableCell>
                </TableRow>
              ) : (
                bills.map((bill) => (
                  <TableRow
                    key={bill.id}
                    className={cn(
                      "text-sm",
                      busyBillId === bill.id && "pointer-events-none opacity-50"
                    )}
                  >
                    <TableCell className="py-4 pl-4 font-mono text-xs">
                      <span
                        className="block max-w-[120px] truncate"
                        title={bill.bill_number}
                      >
                        {bill.bill_number}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 font-semibold text-foreground">
                      <span
                        className="block max-w-[180px] truncate"
                        title={bill.vendor_name}
                      >
                        {bill.vendor_name}
                      </span>
                    </TableCell>
                    <TableCell className="py-4 text-muted-foreground">
                      {new Date(bill.issue_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="py-4 text-muted-foreground">
                      {new Date(bill.due_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="py-4 font-mono">
                      {formatCurrency(bill.amount)}
                    </TableCell>
                    <TableCell className="py-4">
                      <BillStatusBadge status={bill.status} />
                    </TableCell>
                    <TableCell className="py-4 pr-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            disabled={busyBillId === bill.id}
                          >
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            onClick={async () => {
                              try {
                                await downloadBillPDF(bill);
                                toast.success(
                                  "Bill PDF downloaded successfully"
                                );
                              } catch (error) {
                                toast.error(
                                  error instanceof Error
                                    ? error.message
                                    : "Failed to download bill PDF"
                                );
                              }
                            }}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download PDF
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />
                          {canEdit && (
                            <>
                              <DropdownMenuItem onClick={() => onEdit(bill)}>
                                <FileText className="mr-2 h-4 w-4" />
                                Edit Bill
                              </DropdownMenuItem>
                              {(bill.status === "unpaid" ||
                                bill.status === "overdue") && (
                                <DropdownMenuItem
                                  onClick={() => onMarkAsPaid(bill)}
                                >
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Mark as Paid
                                </DropdownMenuItem>
                              )}
                              {bill.status === "paid" && (
                                <DropdownMenuItem
                                  onClick={() => handleMarkAsUnpaidClick(bill)}
                                >
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Mark as Unpaid
                                </DropdownMenuItem>
                              )}
                            </>
                          )}
                          {canDelete && (
                            <>
                              {canEdit && <DropdownMenuSeparator />}
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleDeleteClick(bill)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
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

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Bill"
        description={`Are you sure you want to delete bill ${selectedBill?.bill_number}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        isLoading={deleteMutation.isPending}
        variant="destructive"
      />

      {/* Mark as Unpaid Confirmation Dialog */}
      <ConfirmationDialog
        open={unpaidConfirmOpen}
        onOpenChange={setUnpaidConfirmOpen}
        title="Mark as Unpaid"
        description={`Are you sure you want to mark bill ${selectedBill?.bill_number} as unpaid? This will revert the payment status.`}
        confirmText="Mark as Unpaid"
        cancelText="Cancel"
        onConfirm={handleMarkAsUnpaidConfirm}
        isLoading={markAsUnpaidMutation.isPending}
        variant="default"
      />
    </>
  );
}
