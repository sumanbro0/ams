import {
  approveTransaction,
  getApproveableTransactions,
  PaymentMethod,
  TransactionType,
  type PagedApproveableTransactionReadSchema,
  type ApproveableTransactionReadSchema,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";

export const useGetApproveableTransactionsSuspense = ({
  query,
  transaction_type,
  method,
  date_from,
  date_to,
  page,
  page_size,
}: {
  query?: string;
  transaction_type?: TransactionType;
  method?: PaymentMethod;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}) => {
  return useSuspenseQuery({
    queryKey: [
      "approveable-transactions",
      query,
      transaction_type,
      method,
      date_from,
      date_to,
      page,
      page_size,
    ],
    queryFn: async () => {
      const res = await getApproveableTransactions({
        query: {
          date_from: date_from,
          date_to: date_to,
          page: page,
          page_size: page_size,
          query: query,
          method: method,
          transaction_type,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
  });
};

export const useReviewApproveableTransactionsMutations = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      is_approved,
      remarks,
    }: {
      id: string;
      is_approved: boolean;
      remarks: string;
    }) => {
      const res = await approveTransaction({
        body: {
          is_approved,
          remarks,
        },
        path: {
          id: id,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      toast.success("Transaction approved successfully");
      queryClient.invalidateQueries({ queryKey: ["approveable-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to approve transaction");
    },
  });
};
export function useApprovalsPusher() {
  const queryClient = useQueryClient();
  const channel = usePusherChannel("approvals");
  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    channel,
    "approval.pending",
    (payload) => {
      const newTransaction = payload.data;

      queryClient.setQueriesData<PagedApproveableTransactionReadSchema | null>(
        { queryKey: ["approveable-transactions"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: [newTransaction, ...oldData.items],
            count: oldData.count + 1,
          };
        }
      );
    }
  );
  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    channel,
    "approval.created",
    (payload) => {
      queryClient.setQueriesData(
        { queryKey: ["approveable-transactions"] },
        (oldData: PagedApproveableTransactionReadSchema | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            items: [payload.data, ...oldData.items],
            count: oldData.count + 1,
          };
        }
      );
    }
  );

  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    channel,
    "approval.updated",
    (payload) => {
      queryClient.setQueriesData(
        { queryKey: ["approveable-transactions"] },
        (oldData: PagedApproveableTransactionReadSchema | undefined) => {
          if (!oldData) return oldData;

          if (payload.data.status !== "pending") {
            return {
              ...oldData,
              items: oldData.items.map((item) =>
                item.id === payload.data.id ? payload.data : item
              ),
            };
          }
          return oldData;
        }
      );

      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    }
  );
}
