import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  createTransaction,
  deleteTransaction,
  getTransactions,
  getTransactionSelectList,
  TransactionFilter,
  TransactionUpdateSchema,
  TransactionWriteSchema,
  updateTransaction,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";

type TransactionQuery = TransactionFilter & {
  page?: number;
  page_size?: number;
};

export const useGetTransactions = (filters: TransactionQuery) => {
  const normalizedFilters: Required<TransactionQuery> = {
    query: filters.query ?? undefined,
    transaction_type: filters.transaction_type ?? undefined,
    method: filters.method ?? undefined,
    date_from: filters.date_from ?? undefined,
    date_to: filters.date_to ?? undefined,
    page: filters.page ?? 1,
    page_size: filters.page_size ?? 10,
  } as Required<TransactionQuery>;

  return useSuspenseQuery({
    queryKey: ["transactions", normalizedFilters],
    queryFn: async () => {
      const res = await getTransactions({
        query: {
          date_from: normalizedFilters.date_from,
          date_to: normalizedFilters.date_to,
          transaction_type: normalizedFilters.transaction_type,
          method: normalizedFilters.method,
          query: normalizedFilters.query,
          page: normalizedFilters.page,
          page_size: normalizedFilters.page_size,
        },
      });

      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data ?? null;
    },
  });
};

export const useGetTransactionsList = (query?: string) => {
  return useQuery({
    queryKey: ["transactions-select-list", query],
    queryFn: async () => {
      const res = await getTransactionSelectList({
        query: {
          query,
        },
      });

      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data ?? null;
    },
  });
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      data,
      receipt,
    }: {
      data: TransactionWriteSchema;
      receipt: File;
    }) => {
      const res = await createTransaction({
        body: {
          data: {
            amount: Number(data.amount),
            transaction_type: data.transaction_type,
            category: data.category,
            description: data.description,
            account: data.account,
            voucher_number: data.voucher_number,
            status: data.status,
            payment_method: data.payment_method,
            date: data.date,
          },
          receipt: receipt,
        },
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      if (res.error) {
        console.error(res.error);
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["transactions-select-list"] });
    },
  });
};

export const useUpdateTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
      receipt,
    }: {
      id: string;
      data: TransactionUpdateSchema;
      receipt: File | null;
    }) => {
      const res = await updateTransaction({
        body: {
          data,
          receipt,
        },
        path: {
          id,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }

      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["transactions-select-list"] });
    },
  });
};

export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      const res = await deleteTransaction({
        path: {
          id,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["transactions-select-list"] });
    },
  });
};
