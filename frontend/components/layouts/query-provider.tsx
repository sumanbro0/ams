"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getErrorInfo } from "@/lib/error-handler";
import { toast } from "sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on 403 (permission denied) or 404 (not found)
        const errorInfo = getErrorInfo(error);
        if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
          return false;
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      // Errors in queries will be caught by Next.js error boundaries
      throwOnError: true,
    },
    mutations: {
      onError: (error) => {
        // Show toast for mutation errors (user-initiated actions)
        const errorInfo = getErrorInfo(error);

        // Don't show toast for permission errors in mutations (handled by error boundaries)
        if (errorInfo.type === "FORBIDDEN") {
          return;
        }

        // Show toast for other mutation errors
        toast.error(errorInfo.message, {
          description:
            errorInfo.type === "BAD_REQUEST"
              ? "Please check your input and try again."
              : errorInfo.type === "SERVER_ERROR"
              ? "Our servers encountered an error. Please try again later."
              : undefined,
        });
      },
    },
  },
});

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
