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
import type { BillSchema } from "@/client";

interface BillPDFProps {
  bill: BillSchema;
}

// Logo SVG Component (Reused from Invoice)
const Logo = () => (
  <Svg width="30" height="24" viewBox="0 0 49 40">
    <Path
      fillRule="evenodd"
      d="M17 0C17.5523 0 18 0.447715 18 1V8.39648C18 8.61918 18.2693 8.7307 18.4268 8.57324L26.4141 0.585938C26.7891 0.210936 27.2978 7.97938e-05 27.8281 0H36.5859C36.8511 4.04019e-05 37.1055 0.105468 37.293 0.292969L40.293 3.29297C40.6834 3.68347 40.6834 4.31653 40.293 4.70703L36.4268 8.57324C36.2693 8.73073 36.3808 8.99997 36.6035 9H44.5859C44.8511 9.00004 45.1055 9.10547 45.293 9.29297L48.293 12.293C48.6834 12.6835 48.6834 13.3165 48.293 13.707L44.3535 17.6465C44.1583 17.8417 44.1583 18.1583 44.3535 18.3535L47.5859 21.5859C48.4914 22.4914 49 23.7195 49 25C49 26.2805 48.4913 27.5086 47.5859 28.4141L36.5859 39.4141C36.2109 39.7891 35.7022 39.9999 35.1719 40H32C31.4477 40 31 39.5523 31 39V31.6035C31 31.3808 30.7307 31.2693 30.5732 31.4268L22.5859 39.4141C22.2109 39.7891 21.7022 39.9999 21.1719 40H12.4141C12.1489 40 11.8945 39.8945 11.707 39.707L8.70703 36.707C8.31661 36.3165 8.31661 35.6835 8.70703 35.293L12.5732 31.4268C12.7307 31.2693 12.6192 31 12.3965 31H4.41406C4.1489 31 3.89453 30.8945 3.70703 30.707L0.707031 27.707C0.316606 27.3165 0.316607 26.6835 0.707031 26.293L4.64648 22.3535C4.8417 22.1583 4.8417 21.8417 4.64648 21.6465L1.41406 18.4141C0.508652 17.5086 0 16.2805 0 15C0 13.7195 0.508651 12.4914 1.41406 11.5859L12.4141 0.585938C12.7891 0.210936 13.2978 8.00463e-05 13.8281 0H17ZM20.0713 9C18.7452 9 17.4728 9.52716 16.5352 10.4648L5.85352 21.1465C5.53861 21.4615 5.76165 21.9999 6.20703 22H20.793C21.2383 22.0001 21.4613 22.5386 21.1465 22.8535L13.8535 30.1465C13.5386 30.4615 13.7616 30.9999 14.207 31H28.9287C30.2548 31 31.5272 30.4728 32.4648 29.5352L43.1465 18.8535C43.4417 18.5583 43.2642 18.0663 42.874 18.0059L42.793 18H28.207C27.7616 18 27.5386 17.4615 27.8535 17.1465L35.1465 9.85352C35.4614 9.53855 35.2384 9.00006 34.793 9H20.0713Z"
      fill="#297AFF"
    />
  </Svg>
);

// Compact, clean styles for A5 bill
const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
    fontSize: 9,
  },
  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 15,
  },
  headerLeft: {
    flexDirection: "column",
    justifyContent: "center",
  },
  headerRight: {
    alignItems: "flex-end",
  },
  logoSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoContainer: {
    width: 30,
    height: 24,
  },
  companyInfo: {
    flexDirection: "column",
  },
  companyName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#111827",
  },
  companyTagline: {
    fontSize: 7,
    color: "#6b7280",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 2,
  },
  billNumber: {
    fontSize: 10,
    color: "#6b7280",
    marginBottom: 4,
  },
  // Vendor Info
  section: {
    marginBottom: 15,
  },
  label: {
    fontSize: 8,
    color: "#6b7280",
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  value: {
    fontSize: 10,
    color: "#111827",
  },
  vendorName: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#111827",
  },
  // Dates Row
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  col: {
    flex: 1,
  },
  // Financials
  amountBox: {
    backgroundColor: "#f9fafb",
    padding: 10,
    borderRadius: 4,
    marginTop: 10,
    alignItems: "flex-end",
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 4,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#111827",
  },
  statusBadge: {
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 8,
    fontWeight: "bold",
    color: "#374151",
    textTransform: "uppercase",
  },
  // Notes
  notesSection: {
    marginTop: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  notesText: {
    fontSize: 9,
    fontStyle: "italic",
    color: "#4b5563",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: "center",
    fontSize: 7,
    color: "#9ca3af",
  },
});

export function BillPDF({ bill }: BillPDFProps) {
  const amount = Number(bill.amount) || 0;
  const issueDate = bill.issue_date
    ? format(parseISO(bill.issue_date), "MMM dd, yyyy")
    : "-";
  const dueDate = bill.due_date
    ? format(parseISO(bill.due_date), "MMM dd, yyyy")
    : "-";
  const generatedDate = format(new Date(), "MMM dd, yyyy HH:mm");

  return (
    <Document>
      <Page size="A5" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          {/* Left: Logo & Company */}
          <View style={styles.headerLeft}>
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
          </View>

          {/* Right: Bill Info */}
          <View style={styles.headerRight}>
            <Text style={styles.title}>BILL</Text>
            <Text style={styles.billNumber}>{bill.bill_number}</Text>
            <Text style={styles.statusBadge}>{bill.status}</Text>
          </View>
        </View>

        {/* Vendor */}
        <View style={styles.section}>
          <Text style={styles.label}>From Vendor</Text>
          <Text style={styles.vendorName}>{bill.vendor_name}</Text>
        </View>

        {/* Dates */}
        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.label}>Issue Date</Text>
            <Text style={styles.value}>{issueDate}</Text>
          </View>
          <View style={[styles.col, { alignItems: "flex-end" }]}>
            <Text style={styles.label}>Due Date</Text>
            <Text style={styles.value}>{dueDate}</Text>
          </View>
        </View>

        {/* Amount */}
        <View style={styles.amountBox}>
          <Text style={styles.amountLabel}>Amount Due</Text>
          <Text style={styles.amountValue}>{formatCurrency(amount)}</Text>
        </View>

        {/* Notes */}
        {bill.note && (
          <View style={styles.notesSection}>
            <Text style={styles.label}>Notes</Text>
            <Text style={styles.notesText}>{bill.note}</Text>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          Generated on {generatedDate} • Forge AMS
        </Text>
      </Page>
    </Document>
  );
}
