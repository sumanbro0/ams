"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { MonitoringHeader } from "@/features/monitoring/components/monitoring-header";
import { MonitoringSummaryCards } from "@/features/monitoring/components/monitoring-summary-cards";
import { ActivityLogsCard } from "@/features/monitoring/components/activity-logs-card";
import { AlertsCard } from "@/features/monitoring/components/alerts-card";
import {
  useClearAlerts,
  useGetMonitorLogs,
  useMarkAlertAsRead,
  useMarkAllAlertsAsRead,
  useMonitoringPusher,
} from "@/features/monitoring/use-api";
import {
  getUniqueActions,
  getUserDisplayName,
  getStatusFromSuccess,
} from "@/features/monitoring/utils";

export default function MonitoringPage() {
  const { data } = useGetMonitorLogs();
  const markAlertAsReadMutation = useMarkAlertAsRead();
  const markAllAlertsAsReadMutation = useMarkAllAlertsAsRead();
  const deleteAlert = useClearAlerts();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [pendingAlertId, setPendingAlertId] = useState<number | null>(null);

  const activityLogs = data?.activity_logs || [];
  const alerts = data?.alerts || [];

  const filteredLogs = useMemo(() => {
    return activityLogs.filter((log) => {
      const userName = getUserDisplayName(log.user);
      const matchesSearch =
        userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.entity_id.toLowerCase().includes(searchQuery.toLowerCase());

      const status = getStatusFromSuccess(log.is_success);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesAction =
        actionFilter === "all" || log.action === actionFilter;

      return matchesSearch && matchesStatus && matchesAction;
    });
  }, [activityLogs, searchQuery, statusFilter, actionFilter]);

  const availableActions = useMemo(
    () => getUniqueActions(activityLogs),
    [activityLogs]
  );

  const unreadAlerts = alerts.filter((alert) => !alert.is_read).length;
  const criticalAlerts = alerts.filter(
    (alert) => alert.severity === "CRITICAL"
  ).length;
  useMonitoringPusher();
  const markAsRead = (id: number) => {
    setPendingAlertId(id);
    markAlertAsReadMutation.mutate(id.toString(), {
      onSuccess: () => {
        toast.success("Alert marked as read");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to mark alert as read");
      },
      onSettled: () => {
        setPendingAlertId(null);
      },
    });
  };

  const markAllAsRead = () => {
    markAllAlertsAsReadMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("All alerts marked as read");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to mark all alerts as read");
      },
    });
  };

  return (
    <div className="space-y-4 pt-6 md:p-8">
      <MonitoringHeader />

      <div className="space-y-4">
        <MonitoringSummaryCards
          totalActivity={activityLogs.length}
          unreadAlerts={unreadAlerts}
          criticalAlerts={criticalAlerts}
        />

        <div className="grid gap-4 lg:grid-cols-3">
          <ActivityLogsCard
            logs={filteredLogs}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            actionFilter={actionFilter}
            onActionFilterChange={setActionFilter}
            availableActions={availableActions}
          />

          <AlertsCard
            alerts={alerts}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
            onClearAll={deleteAlert.mutate}
            isDeleting={deleteAlert.isPending}
            pendingAlertId={pendingAlertId}
            isMarkingAllAsRead={markAllAlertsAsReadMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}
