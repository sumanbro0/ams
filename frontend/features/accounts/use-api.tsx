import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import {
  createAccount,
  deleteAccount,
  getAccount,
  getAccountSummary,
  getSelectAccount,
  updateAccount,
} from "@/client";
import type { AccountSchema, AccountTypeChoices } from "@/client";

export const useGetAccountsQuery = ({
  account_type,
  is_active,
  search,
  page,
  page_size,
}: {
  account_type?: AccountTypeChoices;
  is_active?: boolean;
  search?: string;
  page?: number;
  page_size?: number;
}) => {
  const query = useSuspenseQuery({
    queryKey: [
      "accounts",
      {
        account_type,
        is_active,
        search,
        page: page ?? 1,
        page_size: page_size ?? 5,
      },
    ],
    queryFn: async () => {
      const accounts = await getAccount({
        query: {
          account_type,
          is_active,
          name: search,
          page: page ?? 1,
          page_size: page_size ?? 5,
        },
      });
      if (accounts.error) {
        console.error(accounts.error);
        return null;
      }
      return accounts.data ?? null;
    },
  });
  return query;
};

export const useAccountSelectQuery = () => {
  const query = useQuery({
    queryKey: ["account-select"],
    queryFn: async () => {
      const accounts = await getSelectAccount();
      if (accounts.error) {
        console.error(accounts.error);
        return null;
      }
      return accounts.data ?? null;
    },
  });
  return query;
};

export const useSummaryQuery = () => {
  const query = useSuspenseQuery({
    queryKey: ["summary"],
    queryFn: async () => {
      const summary = await getAccountSummary();
      if (summary.error) {
        console.error(summary.error);
        return null;
      }
      return summary.data ?? null;
    },
  });
  return query;
};

export const useCreateAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (account: AccountSchema) => {
      const response = await createAccount({
        body: account,
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["accounts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["account-select"],
      });
      queryClient.invalidateQueries({
        queryKey: ["summary"],
      });
    },
  });
};

export const useUpdateAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (account: Omit<AccountSchema, "balance">) => {
      const response = await updateAccount({
        path: {
          id: account.id,
        },
        body: {
          name: account.name,
          number: account.number,
          account_type: account.account_type,
          category: account.category,
          opening_balance: account.opening_balance,
          is_active: account.is_active,
        },
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["accounts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["account-select"],
      });
      queryClient.invalidateQueries({
        queryKey: ["summary"],
      });
    },
  });
};

export const useDeleteAccountMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const response = await deleteAccount({
        path: {
          id,
        },
      });

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["accounts"],
      });
      queryClient.invalidateQueries({
        queryKey: ["account-select"],
      });
      queryClient.invalidateQueries({
        queryKey: ["summary"],
      });
    },
  });
};
