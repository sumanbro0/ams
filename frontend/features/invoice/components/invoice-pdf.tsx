"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Svg,
  Path,
} from "@react-pdf/renderer";
import { formatCurrency } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import type { InvoiceOutSchema } from "@/client";

// Register fonts for better typography (optional, but recommended)
// You can add custom fonts if needed

interface InvoicePDFProps {
  invoice: InvoiceOutSchema;
}

// Professional styles for government-acceptable invoice
const styles = StyleSheet.create({
  page: {
    padding: 40,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
    fontSize: 10,
  },
  // Header section with logo and company info
  header: {
    marginBottom: 30,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  logoSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoContainer: {
    width: 40,
    height: 32,
  },
  companyInfo: {
    flexDirection: "column",
  },
  companyName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  companyTagline: {
    fontSize: 9,
    color: "#6b7280",
  },
  invoiceLabel: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 8,
    textAlign: "right",
  },
  invoiceNumber: {
    fontSize: 10,
    color: "#6b7280",
    textAlign: "right",
  },
  // Divider
  divider: {
    height: 2,
    backgroundColor: "#e5e7eb",
    marginBottom: 30,
  },
  // Two column layout for billing info
  billingSection: {
    flexDirection: "row",
    marginBottom: 30,
    gap: 40,
  },
  billingColumn: {
    flex: 1,
  },
  billingLabel: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 4,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  billingValue: {
    fontSize: 10,
    color: "#111827",
    marginBottom: 12,
  },
  // Invoice items table
  itemsSection: {
    marginBottom: 30,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#f9fafb",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tableHeaderText: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  tableCell: {
    fontSize: 10,
    color: "#111827",
  },
  colDescription: {
    flex: 2,
  },
  colQuantity: {
    width: 60,
    textAlign: "right",
  },
  colUnitPrice: {
    width: 80,
    textAlign: "right",
  },
  colAmount: {
    width: 80,
    textAlign: "right",
    fontWeight: "bold",
  },
  // Totals section
  totalsSection: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 30,
  },
  totalsContainer: {
    width: 250,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 10,
    color: "#6b7280",
  },
  totalValue: {
    fontSize: 10,
    color: "#111827",
    fontWeight: "bold",
  },
  totalRowFinal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: "#111827",
  },
  totalLabelFinal: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#111827",
  },
  totalValueFinal: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#111827",
  },
  // Notes section
  notesSection: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  notesLabel: {
    fontSize: 9,
    color: "#6b7280",
    marginBottom: 8,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  notesText: {
    fontSize: 10,
    color: "#111827",
    lineHeight: 1.5,
  },
  // Footer
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingTop: 15,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 8,
    color: "#9ca3af",
  },
  statusBadge: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 9,
    fontWeight: "bold",
    color: "#374151",
    textTransform: "uppercase",
  },
});

// Logo SVG Component for PDF
const Logo = () => (
  <Svg width="40" height="32" viewBox="0 0 49 40">
    <Path
      fillRule="evenodd"
      d="M17 0C17.5523 0 18 0.447715 18 1V8.39648C18 8.61918 18.2693 8.7307 18.4268 8.57324L26.4141 0.585938C26.7891 0.210936 27.2978 7.97938e-05 27.8281 0H36.5859C36.8511 4.04019e-05 37.1055 0.105468 37.293 0.292969L40.293 3.29297C40.6834 3.68347 40.6834 4.31653 40.293 4.70703L36.4268 8.57324C36.2693 8.73073 36.3808 8.99997 36.6035 9H44.5859C44.8511 9.00004 45.1055 9.10547 45.293 9.29297L48.293 12.293C48.6834 12.6835 48.6834 13.3165 48.293 13.707L44.3535 17.6465C44.1583 17.8417 44.1583 18.1583 44.3535 18.3535L47.5859 21.5859C48.4914 22.4914 49 23.7195 49 25C49 26.2805 48.4913 27.5086 47.5859 28.4141L36.5859 39.4141C36.2109 39.7891 35.7022 39.9999 35.1719 40H32C31.4477 40 31 39.5523 31 39V31.6035C31 31.3808 30.7307 31.2693 30.5732 31.4268L22.5859 39.4141C22.2109 39.7891 21.7022 39.9999 21.1719 40H12.4141C12.1489 40 11.8945 39.8945 11.707 39.707L8.70703 36.707C8.31661 36.3165 8.31661 35.6835 8.70703 35.293L12.5732 31.4268C12.7307 31.2693 12.6192 31 12.3965 31H4.41406C4.1489 31 3.89453 30.8945 3.70703 30.707L0.707031 27.707C0.316606 27.3165 0.316607 26.6835 0.707031 26.293L4.64648 22.3535C4.8417 22.1583 4.8417 21.8417 4.64648 21.6465L1.41406 18.4141C0.508652 17.5086 0 16.2805 0 15C0 13.7195 0.508651 12.4914 1.41406 11.5859L12.4141 0.585938C12.7891 0.210936 13.2978 8.00463e-05 13.8281 0H17ZM20.0713 9C18.7452 9 17.4728 9.52716 16.5352 10.4648L5.85352 21.1465C5.53861 21.4615 5.76165 21.9999 6.20703 22H20.793C21.2383 22.0001 21.4613 22.5386 21.1465 22.8535L13.8535 30.1465C13.5386 30.4615 13.7616 30.9999 14.207 31H28.9287C30.2548 31 31.5272 30.4728 32.4648 29.5352L43.1465 18.8535C43.4417 18.5583 43.2642 18.0663 42.874 18.0059L42.793 18H28.207C27.7616 18 27.5386 17.4615 27.8535 17.1465L35.1465 9.85352C35.4614 9.53855 35.2384 9.00006 34.793 9H20.0713Z"
      fill="#297AFF"
    />
  </Svg>
);

export function InvoicePDF({ invoice }: InvoicePDFProps) {
  const subtotal = Number(invoice.subtotal) || 0;
  const taxRate = Number(invoice.tax_rate) || 0;
  const taxAmount = Number(invoice.tax_amount) || 0;
  const discount = Number(invoice.discount) || 0;
  const total = Number(invoice.total) || 0;

  const issueDate = invoice.issue_date
    ? format(parseISO(invoice.issue_date), "MMMM dd, yyyy")
    : "";
  const dueDate = invoice.due_date
    ? format(parseISO(invoice.due_date), "MMMM dd, yyyy")
    : "";
  const generatedDate = format(new Date(), "MMMM dd, yyyy 'at' h:mm a");

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header with Logo and Invoice Number */}
        <View style={styles.header}>
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Logo />
            </View>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>Forge AMS</Text>
              <Text style={styles.companyTagline}>
                Account Management System
              </Text>
            </View>
          </View>
          <View>
            <Text style={styles.invoiceLabel}>INVOICE</Text>
            <Text style={styles.invoiceNumber}>{invoice.invoice_number}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Billing Information */}
        <View style={styles.billingSection}>
          <View style={styles.billingColumn}>
            <Text style={styles.billingLabel}>Bill To:</Text>
            <Text style={styles.billingValue}>{invoice.customer_name}</Text>
          </View>
          <View style={styles.billingColumn}>
            <Text style={styles.billingLabel}>Issue Date:</Text>
            <Text style={styles.billingValue}>{issueDate}</Text>
            <Text style={styles.billingLabel}>Due Date:</Text>
            <Text style={styles.billingValue}>{dueDate}</Text>
            <Text style={styles.billingLabel}>Status:</Text>
            <View style={{ marginTop: 4 }}>
              <Text style={styles.statusBadge}>
                {invoice.status.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Invoice Items Table */}
        <View style={styles.itemsSection}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, styles.colDescription]}>
              Description
            </Text>
            <Text style={[styles.tableHeaderText, styles.colQuantity]}>
              Qty
            </Text>
            <Text style={[styles.tableHeaderText, styles.colUnitPrice]}>
              Unit Price
            </Text>
            <Text style={[styles.tableHeaderText, styles.colAmount]}>
              Amount
            </Text>
          </View>
          {invoice.items && invoice.items.length > 0 ? (
            invoice.items.map((item, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.colDescription]}>
                  {item.description || "Item"}
                </Text>
                <Text style={[styles.tableCell, styles.colQuantity]}>
                  {item.quantity || 1}
                </Text>
                <Text style={[styles.tableCell, styles.colUnitPrice]}>
                  {formatCurrency(Number(item.rate) || 0)}
                </Text>
                <Text style={[styles.tableCell, styles.colAmount]}>
                  {formatCurrency(Number(item.amount) || 0)}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.tableRow}>
              <Text
                style={[styles.tableCell, { flex: 1, textAlign: "center" }]}
              >
                No items
              </Text>
            </View>
          )}
        </View>

        {/* Totals Section */}
        <View style={styles.totalsSection}>
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal:</Text>
              <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
            </View>
            {discount > 0 && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Discount:</Text>
                <Text style={styles.totalValue}>
                  -{formatCurrency(discount)}
                </Text>
              </View>
            )}
            {taxRate > 0 && (
              <>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>
                    Tax ({taxRate.toFixed(2)}%):
                  </Text>
                  <Text style={styles.totalValue}>
                    {formatCurrency(taxAmount)}
                  </Text>
                </View>
              </>
            )}
            <View style={styles.totalRowFinal}>
              <Text style={styles.totalLabelFinal}>Total:</Text>
              <Text style={styles.totalValueFinal}>
                {formatCurrency(total)}
              </Text>
            </View>
          </View>
        </View>

        {/* Notes Section */}
        {invoice.note && (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes:</Text>
            <Text style={styles.notesText}>{invoice.note}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>Generated on {generatedDate}</Text>
          <Text style={styles.footerText}>
            This is a computer-generated document. No signature required.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
