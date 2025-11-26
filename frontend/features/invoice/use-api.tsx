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
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";

export const useGetInvoicesSuspense = ({
  page,
  page_size,
  query,
  status,
}: {
  page?: number;
  page_size?: number;
  query?: string;
  status?: InvoiceStatus;
}) => {
  return useSuspenseQuery({
    queryKey: ["invoices", page, page_size, query, status],
    queryFn: async () => {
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
    mutationFn: async ({ id, message }: { id: number; message: string }) => {
      const res = await sendPaymentReminder({
        path: {
          invoice_id: id,
        },
        body: {
          message,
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
