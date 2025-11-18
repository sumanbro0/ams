import type {
    AccountSelectSchema,
    PaymentMethod,
    TransactionReadSchema,
    TransactionStatus,
    TransactionType,
} from "@/client";

export type TransactionFormValues = {
    transaction_type: TransactionType;
    account: string;
    amount: string;
    payment_method: PaymentMethod;
    date: Date;
    category: string;
    description: string;
    voucher_number: string;
    status: TransactionStatus;
};

export interface TransactionFormProps {
    editingTransaction: TransactionReadSchema | null;
    onCancel: () => void;
    accounts: AccountSelectSchema[];
    isSelectLoading: boolean;
    isOpen: boolean;
}