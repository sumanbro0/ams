import { pdf } from "@react-pdf/renderer";
import React from "react";
import { BillPDF } from "../components/bill-pdf";
import type { BillSchema } from "@/client";

/**
 * Generates and downloads a Bill PDF
 * @param bill - The bill data to generate PDF from
 */
export async function downloadBillPDF(bill: BillSchema) {
  try {
    // Generate the PDF blob
    const blob = await pdf(<BillPDF bill={bill} />).toBlob();

    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bill-${bill.bill_number}.pdf`;

    // Trigger download
    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("PDF Generation Error:", error);
    throw new Error("Failed to generate bill PDF");
  }
}
