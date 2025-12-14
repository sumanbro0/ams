/**
 * Hook for fetching and subscribing to sidebar counts
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePusherChannel, usePusherEvent } from "@/hooks/use-pusher";
import { pusherClient } from "@/lib/pusher";
import {
  type ApproveableTransactionReadSchema,
  type AlertSchema,
  getCounts,
  CountsSchema,
} from "@/client";
import { getErrorMessage } from "@/lib/error-handler";

async function fetchCounts(): Promise<CountsSchema> {
  const response = await getCounts();

  if (response.error) {
    throw new Error(getErrorMessage(response.error));
  }

  if (response.data?.data) {
    return response.data.data;
  }

  throw new Error("Failed to fetch counts");
}

export function useSidebarCounts() {
  const queryClient = useQueryClient();

  // Fetch initial counts
  const { data: counts = { pending_approvals: 0, unread_alerts: 0 } } =
    useQuery({
      queryKey: ["sidebar-counts"],
      queryFn: fetchCounts,
      refetchInterval: 30000, // Refetch every 30 seconds as fallback
    });

  // Subscribe to count updates via Pusher
  const countsChannel = usePusherChannel("counts");
  usePusherEvent<{ data: CountsSchema }>(
    countsChannel,
    "counts.updated",
    (payload) => {
      queryClient.setQueryData<CountsSchema>(["sidebar-counts"], payload.data);
    }
  );

  // Subscribe to approvals channel to update pending approvals count
  const approvalsChannel = usePusherChannel("approvals");

  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    approvalsChannel,
    "approval.pending",
    () => {
      queryClient.setQueryData<CountsSchema>(["sidebar-counts"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pending_approvals: oldData.pending_approvals + 1,
        };
      });
    }
  );

  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    approvalsChannel,
    "approval.created",
    () => {
      queryClient.setQueryData<CountsSchema>(["sidebar-counts"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pending_approvals: oldData.pending_approvals + 1,
        };
      });
    }
  );

  usePusherEvent<{ data: ApproveableTransactionReadSchema }>(
    approvalsChannel,
    "approval.updated",
    (payload) => {
      // If approval_info was added (approved/rejected), decrease count
      if (payload.data.approval_info?.is_approved !== undefined) {
        queryClient.setQueryData<CountsSchema>(
          ["sidebar-counts"],
          (oldData) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              pending_approvals: Math.max(0, oldData.pending_approvals - 1),
            };
          }
        );
      }
    }
  );

  // Subscribe to monitoring channel to update unread alerts count
  const monitoringChannel = usePusherChannel("monitoring");

  usePusherEvent<{ data: AlertSchema }>(
    monitoringChannel,
    "alert.created",
    () => {
      queryClient.setQueryData<CountsSchema>(["sidebar-counts"], (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          unread_alerts: oldData.unread_alerts + 1,
        };
      });
    }
  );

  usePusherEvent<{ data: AlertSchema }>(
    monitoringChannel,
    "alert.updated",
    (payload) => {
      // If alert was marked as read, decrease count
      if (payload.data.is_read) {
        queryClient.setQueryData<CountsSchema>(
          ["sidebar-counts"],
          (oldData) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              unread_alerts: Math.max(0, oldData.unread_alerts - 1),
            };
          }
        );
      }
    }
  );

  return counts;
}
