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
  type PagedTransactionReadSchema,
  type TransactionReadSchema,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";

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

// Pusher hooks for realtime updates
export function useTransactionsPusher() {
  const queryClient = useQueryClient();
  const channel = usePusherChannel("transactions");

  usePusherEvent<{ data: TransactionReadSchema }>(
    channel,
    "transaction.created",
    (payload) => {
      const newTransaction = payload.data;
      
      // Update all transactions queries
      queryClient.setQueriesData<PagedTransactionReadSchema | null>(
        { queryKey: ["transactions"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: [newTransaction, ...oldData.items],
            count: oldData.count + 1,
          };
        }
      );
      
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  );

  usePusherEvent<{ data: TransactionReadSchema }>(
    channel,
    "transaction.updated",
    (payload) => {
      const updatedTransaction = payload.data;
      
      // Update all transactions queries
      queryClient.setQueriesData<PagedTransactionReadSchema | null>(
        { queryKey: ["transactions"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: oldData.items.map((item) =>
              item.id === updatedTransaction.id ? updatedTransaction : item
            ),
          };
        }
      );
      
      queryClient.invalidateQueries({
        queryKey: ["approveable-transactions"],
      });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  );

  usePusherEvent<{ data: { id: string } }>(
    channel,
    "transaction.deleted",
    (payload) => {
      const deletedId = payload.data.id;
      
      // Update all transactions queries
      queryClient.setQueriesData<PagedTransactionReadSchema | null>(
        { queryKey: ["transactions"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: oldData.items.filter((item) => item.id !== deletedId),
            count: Math.max(0, oldData.count - 1),
          };
        }
      );
      
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    }
  );
}
