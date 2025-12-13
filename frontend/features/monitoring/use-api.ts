import {
  getMonitorLogs,
  markActivityLogAsRead,
  markAlertAsRead,
  markAllActivityLogsAsRead,
  markAllAlertsAsRead,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";

export const useGetMonitorLogs = () => {
  return useSuspenseQuery({
    queryKey: ["monitor-logs"],
    queryFn: async () => {
      const res = await getMonitorLogs();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
  });
};

export const useMarkAllAlertsAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await markAllAlertsAsRead();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
    },
  });
};

export const useMarkAllActivityLogsAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await markAllActivityLogsAsRead();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
  });
};

export const useMarkAlertAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await markAlertAsRead({
        path: {
          alert_id: Number(id),
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
    },
  });
};

export const useMarkActivityLogAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await markActivityLogAsRead({
        path: {
          activity_log_id: Number(id),
        },
      });
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
    },
  });
};
