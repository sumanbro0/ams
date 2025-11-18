import type { PaymentMethod, TransactionStatus, TransactionType } from "@/client";

export const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = [
    { value: "cash", label: "Cash" },
    { value: "bank_transfer", label: "Bank Transfer" },
    { value: "esewa", label: "eSewa" },
    { value: "khalti", label: "Khalti" },
    { value: "fonepay", label: "Fonepay" },
    { value: "imepay", label: "IMEpay" },
    { value: "connect_ips", label: "Connect IPS" },
    { value: "other", label: "Other" },
];

export const TRANSACTION_TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
    { value: "deposit", label: "Deposit" },
    { value: "withdraw", label: "Withdraw" },
];

export const STATUS_OPTIONS: { value: TransactionStatus; label: string }[] = [
    { value: "pending", label: "Pending" },
    { value: "completed", label: "Completed" },
    { value: "failed", label: "Failed" },
];