import {
  getBills,
  createBill,
  updateBill,
  deleteBill,
  BillFilter,
  BillCreateSchema,
  BillUpdateSchema,
  getBillSummary,
  markBillAsUnpaid,
  markBillAsPaid,
  type BillSchema,
  PagedBillSchema,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";

import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";

export function useGetBillsQuery(
  filters: BillFilter,
  page: number = 1,
  page_size: number = 10
) {
  return useSuspenseQuery({
    queryKey: ["bills", filters, page, page_size],
    queryFn: async () => {
      const res = await getBills({
        query: {
          page: page,
          page_size: page_size,
          status: filters.status,
          query: filters.query,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
  });
}

export const useGetBillSummaryQuery = () => {
  return useSuspenseQuery({
    queryKey: ["bill-summary"],
    queryFn: async () => {
      const res = await getBillSummary();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
  });
};

export function useCreateBillMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: BillCreateSchema) => {
      const res = await createBill({ body: data });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["bill-summary"] });
    },
  });
}

export function useMarkBillAsPaidMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: number;
      data: { transaction: string; note: string | null };
    }) => {
      if (!params.data.transaction) {
        throw new Error("Transaction is required");
      }
      const res = await markBillAsPaid({
        path: { id: params.id },
        body: {
          transaction: params.data.transaction,
          note: params.data.note ?? undefined,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["bill-summary"] });
    },
  });
}

export function useUpdateBillMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: number; data: BillUpdateSchema }) => {
      const res = await updateBill({
        path: { id: params.id },
        body: params.data,
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["bill-summary"] });
    },
  });
}

export function useMarkBillAsUnpaidMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await markBillAsUnpaid({ path: { id } });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["bill-summary"] });
    },
  });
}

export function useDeleteBillMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteBill({ path: { id } });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bills"] });
      queryClient.invalidateQueries({ queryKey: ["bill-summary"] });
    },
  });
}

// Pusher hooks for realtime updates
export function useBillsPusher() {
  const queryClient = useQueryClient();
  const channel = usePusherChannel("bills");

  usePusherEvent<{ data: BillSchema }>(channel, "bill.created", (payload) => {
    const newBill = payload.data;

    queryClient.setQueriesData<{ data: PagedBillSchema }>(
      { queryKey: ["bills"] },
      (oldData) => {
        if (!oldData?.data) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            items: [newBill, ...oldData.data.items],
            count: oldData.data.count + 1,
          },
        };
      }
    );
  });

  usePusherEvent<{ data: BillSchema }>(channel, "bill.updated", (payload) => {
    const updatedBill = payload.data;

    queryClient.setQueriesData<{ data: PagedBillSchema }>(
      { queryKey: ["bills"] },
      (oldData) => {
        if (!oldData?.data) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            items: oldData.data.items.map((item) =>
              item.id === updatedBill.id ? updatedBill : item
            ),
          },
        };
      }
    );
  });

  usePusherEvent<{ data: { id: number } }>(
    channel,
    "bill.deleted",
    (payload) => {
      const deletedId = payload.data.id;

      queryClient.setQueriesData<{ data: PagedBillSchema }>(
        { queryKey: ["bills"] },
        (oldData) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              items: oldData.data.items.filter((item) => item.id !== deletedId),
              count: Math.max(0, oldData.data.count - 1),
            },
          };
        }
      );
    }
  );
}
