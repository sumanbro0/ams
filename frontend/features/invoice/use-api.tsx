import {
  createInvoice,
  deleteInvoice,
  InvoiceCreateSchema,
  InvoiceUpdateSchema,
  listInvoices,
  updateInvoice,
  updateInvoiceStatus,
  InvoiceStatus,
  markInvoiceAsPaid,
  sendPaymentReminder,
  type PagedInvoiceOutSchema,
  type InvoiceOutSchema,
  listInvoiceReminders,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  useQuery,
} from "@tanstack/react-query";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";

export const useGetInvoicesSuspense = ({
  page,
  page_size,
  query,
  status,
}: {
  page?: number;
  page_size?: number;
  query?: string;
  status?: InvoiceStatus | "past";
}) => {
  return useSuspenseQuery({
    queryKey: ["invoices", page, page_size, query, status],
    queryFn: async () => {
      // Handle "past" status by fetching both paid and cancelled invoices
      if (status === "past") {
        const [paidRes, cancelledRes] = await Promise.all([
          listInvoices({
            query: {
              page: page ?? 1,
              page_size: page_size ?? 10,
              query: query,
              status: "paid" as InvoiceStatus,
            },
          }),
          listInvoices({
            query: {
              page: page ?? 1,
              page_size: page_size ?? 10,
              query: query,
              status: "cancelled" as InvoiceStatus,
            },
          }),
        ]);

        if (paidRes.error) {
          throw new Error(getErrorMessage(paidRes.error));
        }
        if (cancelledRes.error) {
          throw new Error(getErrorMessage(cancelledRes.error));
        }

        // Combine results from both queries
        const paidInvoices = paidRes.data?.items ?? [];
        const cancelledInvoices = cancelledRes.data?.items ?? [];

        // Combine and deduplicate by invoice ID
        const allInvoices = [...paidInvoices, ...cancelledInvoices];
        const uniqueInvoices = Array.from(
          new Map(allInvoices.map((invoice) => [invoice.id, invoice])).values()
        );

        // Sort by updated_at descending (most recent first)
        uniqueInvoices.sort((a, b) => {
          const dateA = new Date(a.updated_at).getTime();
          const dateB = new Date(b.updated_at).getTime();
          return dateB - dateA;
        });

        // Return data in the same format as regular query
        return {
          items: uniqueInvoices,
          count: uniqueInvoices.length,
          page: page ?? 1,
          page_size: page_size ?? 10,
        } as PagedInvoiceOutSchema;
      }

      // Regular status filtering
      const res = await listInvoices({
        query: {
          page: page ?? 1,
          page_size: page_size ?? 10,
          query: query,
          status: status,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
  });
};

export const useCreateInvoiceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InvoiceCreateSchema) => {
      const res = await createInvoice({
        body: data,
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
    },
  });
};

export const useUpdateInvoiceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      data,
      id,
    }: {
      data: InvoiceUpdateSchema;
      id: number;
    }) => {
      const res = await updateInvoice({
        body: data,
        path: {
          invoice_id: id,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
    },
  });
};

export const useDeleteInvoiceMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteInvoice({
        path: {
          invoice_id: id,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
    },
  });
};

export const useChangeInvoiceStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: number;
      status: InvoiceStatus;
    }) => {
      const res = await updateInvoiceStatus({
        path: {
          invoice_id: id,
        },
        query: {
          status,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
    },
  });
};

export const useMarkInvoiceAsPaidMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: number;
      data: { transaction: string; note: string | null };
    }) => {
      if (!params.data.transaction) {
        throw new Error("Transaction is required");
      }
      const res = await markInvoiceAsPaid({
        path: {
          invoice_id: params.id,
        },
        body: params.data,
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
    },
  });
};

export const useSendReminderMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      message,
      attachment,
    }: {
      id: number;
      message: string;
      attachment: Blob | null;
    }) => {
      const res = await sendPaymentReminder({
        path: {
          invoice_id: id,
        },
        body: {
          payload: {
            message,
          },
          attachment: attachment || undefined,
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["invoices"],
      });
      queryClient.invalidateQueries({
        queryKey: ["invoice-reminders", variables.id],
      });
    },
  });
};

export const useGetInvoiceReminders = (invoiceId: number | null) => {
  return useQuery({
    queryKey: ["invoice-reminders", invoiceId],
    queryFn: async () => {
      if (!invoiceId) return [];
      // This will be available after regenerating the client
      // For now, we'll use a direct fetch
      const response = await listInvoiceReminders({
        path: {
          invoice_id: invoiceId,
        },
      });
      if (response.error) {
        throw new Error(getErrorMessage(response.error));
      }
      return response.data;
    },
    enabled: !!invoiceId,
  });
};

// Pusher hooks for realtime updates
export function useInvoicesPusher() {
  const queryClient = useQueryClient();
  const channel = usePusherChannel("invoices");

  usePusherEvent<{ data: InvoiceOutSchema }>(
    channel,
    "invoice.created",
    (payload) => {
      const newInvoice = payload.data;

      queryClient.setQueriesData<PagedInvoiceOutSchema | null>(
        { queryKey: ["invoices"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: [newInvoice, ...oldData.items],
            count: oldData.count + 1,
          };
        }
      );
    }
  );

  usePusherEvent<{ data: InvoiceOutSchema }>(
    channel,
    "invoice.updated",
    (payload) => {
      const updatedInvoice = payload.data;

      queryClient.setQueriesData<PagedInvoiceOutSchema | null>(
        { queryKey: ["invoices"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: oldData.items.map((item) =>
              item.id === updatedInvoice.id ? updatedInvoice : item
            ),
          };
        }
      );
    }
  );

  usePusherEvent<{ data: { id: number } }>(
    channel,
    "invoice.deleted",
    (payload) => {
      const deletedId = payload.data.id;

      queryClient.setQueriesData<PagedInvoiceOutSchema | null>(
        { queryKey: ["invoices"] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            items: oldData.items.filter((item) => item.id !== deletedId),
            count: Math.max(0, oldData.count - 1),
          };
        }
      );
    }
  );
}
