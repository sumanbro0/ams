import { useState } from "react";
import { format } from "date-fns";
import { Download, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

export type Payment = {
  id: string;
  invoice_id?: string;
  bill_id?: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number: string;
  receipt_file?: string;
  type: "invoice" | "bill";
  customer_vendor_name: string;
};

type PaymentsTableProps = {
  payments: Payment[];
  onEdit: (payment: Payment) => void;
  onDelete: (payment: Payment) => void;
};

export function PaymentsTable({
  payments,
  onEdit,
  onDelete,
}: PaymentsTableProps) {
  const hasPayments = payments.length > 0;
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const handleDeleteClick = (payment: Payment) => {
    setSelectedPayment(payment);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedPayment) {
      onDelete(selectedPayment);
      setDeleteConfirmOpen(false);
      setSelectedPayment(null);
    }
  };

  return (
    <>
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer/Vendor</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Receipt</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!hasPayments && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-10 text-center text-muted-foreground"
                >
                  No payments found for the selected filters.
                </TableCell>
              </TableRow>
            )}

            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-medium">
                  {payment.reference_number}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      payment.type === "invoice" ? "default" : "secondary"
                    }
                  >
                    {payment.type === "invoice"
                      ? payment.invoice_id
                      : payment.bill_id}
                  </Badge>
                </TableCell>
                <TableCell>{payment.customer_vendor_name}</TableCell>
                <TableCell className="font-medium">
                  ${payment.amount.toLocaleString()}
                </TableCell>
                <TableCell>{payment.payment_method}</TableCell>
                <TableCell>
                  {payment.payment_date
                    ? format(new Date(payment.payment_date), "MMM dd, yyyy")
                    : "-"}
                </TableCell>
                <TableCell>
                  {payment.receipt_file ? (
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                      <span className="sr-only">Download receipt</span>
                    </Button>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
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
                      <DropdownMenuItem onClick={() => onEdit(payment)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit Payment
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteClick(payment)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ConfirmationDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title="Delete Payment"
        description={`Are you sure you want to delete payment ${selectedPayment?.reference_number}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        variant="destructive"
      />
    </>
  );
}
