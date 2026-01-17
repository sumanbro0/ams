import { getReport, getReportSummary, getReportFinancials, getReportAnalytics, getReportInsights } from "@/client";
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
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    throwOnError: true,
  });
};

// New parallel endpoint hooks
export const useGetReportSummary = ({
  dateFrom,
  dateTo,
  enabled = true,
}: {
  dateFrom: string;
  dateTo: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ["report-summary", dateFrom, dateTo],
    queryFn: async () => {
      const res = await getReportSummary({
        query: {
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      if (res.error) {
        const error = new Error(getErrorMessage(res.error));
        const errorInfo = getErrorInfo(res.error);
        (error as any).errorInfo = errorInfo;
        throw error;
      }
      return res.data?.data ?? null;
    },
    enabled,
    retry: (failureCount, error) => {
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useGetReportFinancials = ({
  dateFrom,
  dateTo,
  enabled = true,
}: {
  dateFrom: string;
  dateTo: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ["report-financials", dateFrom, dateTo],
    queryFn: async () => {
      const res = await getReportFinancials({
        query: {
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      if (res.error) {
        const error = new Error(getErrorMessage(res.error));
        const errorInfo = getErrorInfo(res.error);
        (error as any).errorInfo = errorInfo;
        throw error;
      }
      return res.data?.data ?? null;
    },
    enabled,
    retry: (failureCount, error) => {
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useGetReportAnalytics = ({
  dateFrom,
  dateTo,
  enabled = true,
}: {
  dateFrom: string;
  dateTo: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ["report-analytics", dateFrom, dateTo],
    queryFn: async () => {
      const res = await getReportAnalytics({
        query: {
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      if (res.error) {
        const error = new Error(getErrorMessage(res.error));
        const errorInfo = getErrorInfo(res.error);
        (error as any).errorInfo = errorInfo;
        throw error;
      }
      return res.data?.data ?? null;
    },
    enabled,
    retry: (failureCount, error) => {
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 10 * 60 * 1000, // 10 minutes for analytics
  });
};

export const useGetReportInsights = ({
  dateFrom,
  dateTo,
  enabled = true,
}: {
  dateFrom: string;
  dateTo: string;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ["report-insights", dateFrom, dateTo],
    queryFn: async () => {
      const res = await getReportInsights({
        query: {
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      if (res.error) {
        const error = new Error(getErrorMessage(res.error));
        const errorInfo = getErrorInfo(res.error);
        (error as any).errorInfo = errorInfo;
        throw error;
      }
      return res.data?.data ?? null;
    },
    enabled,
    retry: (failureCount, error) => {
      const errorInfo = getErrorInfo(error);
      if (errorInfo.type === "FORBIDDEN" || errorInfo.type === "NOT_FOUND") {
        return false;
      }
      return failureCount < 2;
    },
    staleTime: 5 * 60 * 1000,
  });
};

