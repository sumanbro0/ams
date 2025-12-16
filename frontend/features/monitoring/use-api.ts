import {
  checkAlerts,
  clearAllAlerts,
  getMonitorLogs,
  markActivityLogAsRead,
  markAlertAsRead,
  markAllActivityLogsAsRead,
  markAllAlertsAsRead,
  type MonitorLogSchema,
  type AlertSchema,
  type ActivityLogSchema,
} from "@/client";
import { getErrorMessage } from "@/lib/utils";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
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

export const useCheckAlerts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await checkAlerts();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
      toast.success("Alerts checked successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useClearAlerts = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await clearAllAlerts();
      if (res.error) {
        throw new Error(getErrorMessage(res.error));
      }
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["monitor-logs"] });
      toast.success("Alerts deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

// Pusher hooks for realtime updates
export function useMonitoringPusher() {
  const queryClient = useQueryClient();
  const channel = usePusherChannel("monitoring");

  usePusherEvent<{ data: AlertSchema }>(
    channel,
    "alert.created",
    (payload) => {
      const newAlert = payload.data;
      
      queryClient.setQueryData<MonitorLogSchema | null>(
        ["monitor-logs"],
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            alerts: [newAlert, ...oldData.alerts],
          };
        }
      );
    }
  );

  usePusherEvent<{ data: AlertSchema }>(
    channel,
    "alert.updated",
    (payload) => {
      const updatedAlert = payload.data;
      
      queryClient.setQueryData<MonitorLogSchema | null>(
        ["monitor-logs"],
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            alerts: oldData.alerts.map((item) =>
              item.id === updatedAlert.id ? updatedAlert : item
            ),
          };
        }
      );
    }
  );

  usePusherEvent<{ data: ActivityLogSchema }>(
    channel,
    "activity_log.created",
    (payload) => {
      const newActivityLog = payload.data;
      
      queryClient.setQueryData<MonitorLogSchema | null>(
        ["monitor-logs"],
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            activity_logs: [newActivityLog, ...oldData.activity_logs],
          };
        }
      );
    }
  );

  usePusherEvent<{ data: ActivityLogSchema }>(
    channel,
    "activity_log.updated",
    (payload) => {
      const updatedActivityLog = payload.data;
      
      queryClient.setQueryData<MonitorLogSchema | null>(
        ["monitor-logs"],
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            activity_logs: oldData.activity_logs.map((item) =>
              item.id === updatedActivityLog.id ? updatedActivityLog : item
            ),
          };
        }
      );
    }
  );
}
