import { getReport } from "@/client";
import { getErrorMessage, getErrorInfo } from "@/lib/error-handler";
import { useQuery } from "@tanstack/react-query";

export const useGetReportsPageInfo = ({
  dateFrom,
  dateTo,
  enabled = true,
}: {
  dateFrom: string;
  dateTo: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ["reports-page-info", dateFrom, dateTo],
    queryFn: async () => {
      const res = await getReport({
        query: {
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      if (res.error) {
        const error = new Error(getErrorMessage(res.error));
        // Add error info to error object for error boundaries
        const errorInfo = getErrorInfo(res.error);
        (error as any).errorInfo = errorInfo;
        throw error;
      }
      return res.data ?? null;
    },
    enabled,
    retry: (failureCount, error) => {
      // Don't retry on 403 (permission denied) or 404
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    // Throw errors so Next.js error boundaries can catch them
    throwOnError: true,
  });
};
