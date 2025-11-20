export type InvoiceItem = {
    id: string;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
};

export type Invoice = {
    id: string;
    invoiceNumber: string;
    customerName: string;
    customerId: string;
    amount: number;
    status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
    dueDate: string;
    issueDate: string;
    items: InvoiceItem[];
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    discount: number;
    total: number;
    paymentTerms: string;
    notes: string;
};

export type InvoiceFormData = {
    invoiceNumber: string;
    customerName: string;
    customerId: string;
    issueDate: Date;
    dueDate: Date;
    paymentTerms: string;
    status: Invoice["status"];
    notes: string;
    taxRate: number;
    discount: number;
    items: InvoiceItem[];
};