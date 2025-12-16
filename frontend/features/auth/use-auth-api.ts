import {
  queryOptions,
  useMutation,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { getMe, login, LoginData, LoginSchema } from "@/client";
import { useAuthStore } from "./use-auth-store";

export const useLoginMutation = () => {
  return useMutation({
    mutationFn: async (data: LoginSchema) => {
      const res = await login({ body: data });
      if (res.error || res.status !== 200) {
        throw new Error(res.error?.detail);
      }
      useAuthStore.setState({
        accessToken: res.data?.access,
        refreshToken: res.data?.refresh,
        permissions: res.data?.permissions || [],
      });

      // Also fetch user data to get permissions if not in token response
      if (!res.data?.permissions || res.data.permissions.length === 0) {
        try {
          const meRes = await getMe();
          if (meRes.data && !meRes.error && meRes.status === 200) {
            useAuthStore.setState({
              permissions: meRes.data.permissions || [],
            });
          }
        } catch (e) {
          // Ignore error, permissions will be fetched later
        }
      }

      return res.data ?? null;
    },
  });
};

export const getMeQueryOptions = () =>
  queryOptions({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await getMe();
      if (res.error || res.status !== 200) {
        throw new Error(res.error?.detail);
      }
      // Store permissions in auth store
      if (res.data?.permissions) {
        useAuthStore.setState({
          permissions: res.data.permissions,
          gotMe: true,
        });
      }
      return res.data ?? null;
    },
  });
