import { queryOptions, useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { getMe, login, LoginData, LoginSchema } from "@/client";
import { useAuthStore } from "./use-auth-store";

export const useLoginMutation = () => {
    return useMutation({
        mutationFn: async (data: LoginSchema) => {
            const res = await login({ body: data })
            if (res.error || res.status !== 200) {
                throw new Error(res.error?.detail)
            }
            useAuthStore.setState({
                accessToken: res.data?.access,
                refreshToken: res.data?.refresh,
            })

            return res.data ?? null;
        },
    });
};



export const getMeQueryOptions = () => queryOptions({
    queryKey: ["me"],
    queryFn: async () => {
        const res = await getMe()
        if (res.error || res.status !== 200) {
            throw new Error(res.error?.detail)
        }
        return res.data ?? null
    },
}
)
