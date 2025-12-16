"use client";
import { TransactionsClient } from "@/features/transactions/components/transactions-client";
import { useTransactionsPusher } from "@/features/transactions/use-api";

export default function TransactionsPage() {
  useTransactionsPusher();
  return <TransactionsClient />;
}
