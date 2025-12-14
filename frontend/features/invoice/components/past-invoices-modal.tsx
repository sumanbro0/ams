"use client";

import { useState, useMemo, Suspense } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, History, CheckCircle2, XCircle, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetInvoicesSuspense } from "../use-api";
import type { InvoiceOutSchema } from "@/client";
import { formatCurrency } from "@/lib/utils";
import { InvoiceStatusBadge } from "./invoice-status-badge";
import { downloadInvoicePDF } from "../utils/pdf-download";
import { toast } from "sonner";
import { InvoiceTableSkeleton } from "./invoice-skeletion";
import { Card, CardContent } from "@/components/ui/card";

type PastInvoicesModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditInvoice?: (invoice: InvoiceOutSchema) => void;
};

function PastInvoicesContent({ onEditInvoice }: { onEditInvoice?: (invoice: InvoiceOutSchema) => void }) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: invoices } = useGetInvoicesSuspense({
    page: 1,
    page_size: 1000,
    query: searchQuery.trim() || undefined,
    status: "past",
  });

  const invoicesList = invoices?.items ?? [];

  // Calculate statistics
  const stats = useMemo(() => {
    const paid = invoicesList.filter((inv) => inv.status === "paid");
    const cancelled = invoicesList.filter((inv) => inv.status === "cancelled");
    const totalPaid = paid.reduce((sum, inv) => sum + Number(inv.total), 0);
    const totalCancelled = cancelled.reduce((sum, inv) => sum + Number(inv.total), 0);

    return {
      total: invoicesList.length,
      paid: paid.length,
      cancelled: cancelled.length,
      totalPaid,
      totalCancelled,
    };
  }, [invoicesList]);

  const handleDownloadPDF = async (invoice: InvoiceOutSchema) => {
    try {
      await downloadInvoicePDF(invoice);
      toast.success("Invoice PDF downloaded successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to download invoice PDF"
      );
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search past invoices by number or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="py-4">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Past Invoices</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <History className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Paid Invoices</p>
                <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatCurrency(stats.totalPaid)}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="py-4">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Cancelled Invoices</p>
                <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatCurrency(stats.totalCancelled)}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices List */}
      <ScrollArea className="flex-1 pr-4">
        {invoicesList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <History className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              No past invoices found
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {searchQuery
                ? "Try adjusting your search query"
                : "Past invoices will appear here once invoices are paid or cancelled"}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {invoicesList.map((invoice) => (
              <Card
                key={invoice.id}
                className="hover:bg-accent/50 transition-colors cursor-pointer"
              >
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="font-mono text-sm font-semibold">
                          {invoice.invoice_number}
                        </div>
                        <InvoiceStatusBadge status={invoice.status} />
                      </div>
                      <p className="font-medium text-foreground mb-1">
                        {invoice.customer_name}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span>
                          Issue: {new Date(invoice.issue_date).toLocaleDateString()}
                        </span>
                        <span>
                          Due: {new Date(invoice.due_date).toLocaleDateString()}
                        </span>
                        <span className="font-semibold text-foreground">
                          {formatCurrency(Number(invoice.total))}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadPDF(invoice)}
                        className="h-8"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        PDF
                      </Button>
                      {onEditInvoice && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEditInvoice(invoice)}
                          className="h-8"
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          View
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

export function PastInvoicesModal({
  open,
  onOpenChange,
  onEditInvoice,
}: PastInvoicesModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Past Invoices
          </DialogTitle>
          <DialogDescription>
            View all paid and cancelled invoices. Search and filter to find specific invoices.
          </DialogDescription>
        </DialogHeader>

        <Suspense fallback={<InvoiceTableSkeleton />}>
          <PastInvoicesContent onEditInvoice={onEditInvoice} />
        </Suspense>
      </DialogContent>
    </Dialog>
  );
}

