import { Document, pdf } from "@react-pdf/renderer";
import React from "react";
import { InvoicePDF } from "../components/invoice-pdf";
import type { InvoiceOutSchema } from "@/client";

/**
 * Generates and downloads a PDF invoice
 * @param invoice - The invoice data to generate PDF from
 */
export async function downloadInvoicePDF(invoice: InvoiceOutSchema) {
  try {
    // Create the PDF document using React.createElement

    // Generate the PDF blob
    const blob = await pdf(<InvoicePDF invoice={invoice} />).toBlob();

    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `invoice-${invoice.invoice_number}.pdf`;

    // Trigger download
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw new Error("Failed to generate PDF invoice");
  }
}
