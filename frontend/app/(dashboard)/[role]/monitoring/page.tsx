"use client";

import { useState } from "react";
import { MonitoringHeader } from "@/features/monitoring/components/monitoring-header";
import { MonitoringSummaryCards } from "@/features/monitoring/components/monitoring-summary-cards";
import {
  ActivityLogsCard,
  ActivityLog,
} from "@/features/monitoring/components/activity-logs-card";
import {
  AlertsCard,
  Alert,
} from "@/features/monitoring/components/alerts-card";

const mockActivityLogs: ActivityLog[] = [
  {
    id: "1",
    timestamp: "2024-01-15 14:32:15",
    user: "John Doe",
    action: "Create Invoice",
    entity: "Invoice",
    entityId: "INV-2024-001",
    status: "success",
    ipAddress: "192.168.1.100",
    details: "Created invoice for $5,000",
  },
  {
    id: "2",
    timestamp: "2024-01-15 14:28:43",
    user: "Jane Smith",
    action: "Update Transaction",
    entity: "Transaction",
    entityId: "TXN-2024-156",
    status: "success",
    ipAddress: "192.168.1.105",
    details: "Updated transaction amount to $2,300",
  },
  {
    id: "3",
    timestamp: "2024-01-15 14:15:22",
    user: "Mike Johnson",
    action: "Delete Bill",
    entity: "Bill",
    entityId: "BILL-2024-089",
    status: "failed",
    ipAddress: "192.168.1.110",
    details: "Failed: Insufficient permissions",
  },
  {
    id: "4",
    timestamp: "2024-01-15 14:05:11",
    user: "Sarah Williams",
    action: "Approve Transaction",
    entity: "Transaction",
    entityId: "TXN-2024-155",
    status: "success",
    ipAddress: "192.168.1.115",
    details: "Approved transaction for $8,500",
  },
  {
    id: "5",
    timestamp: "2024-01-15 13:58:30",
    user: "Tom Brown",
    action: "Record Payment",
    entity: "Payment",
    entityId: "PAY-2024-234",
    status: "success",
    ipAddress: "192.168.1.120",
    details: "Recorded payment of $3,200",
  },
  {
    id: "6",
    timestamp: "2024-01-15 13:45:18",
    user: "Emily Davis",
    action: "Create Bill",
    entity: "Bill",
    entityId: "BILL-2024-090",
    status: "pending",
    ipAddress: "192.168.1.125",
    details: "Bill pending approval",
  },
];

const mockAlerts: Alert[] = [
  {
    id: "1",
    type: "critical",
    message: "Multiple failed login attempts detected from IP 192.168.1.200",
    timestamp: "2024-01-15 14:45:00",
    read: false,
  },
  {
    id: "2",
    type: "warning",
    message: "5 invoices are overdue by more than 30 days",
    timestamp: "2024-01-15 14:30:00",
    read: false,
  },
  {
    id: "3",
    type: "critical",
    message: "Unauthorized access attempt to admin panel",
    timestamp: "2024-01-15 14:15:00",
    read: true,
  },
  {
    id: "4",
    type: "info",
    message: "System backup completed successfully",
    timestamp: "2024-01-15 14:00:00",
    read: true,
  },
  {
    id: "5",
    type: "warning",
    message: "Database storage usage at 85%",
    timestamp: "2024-01-15 13:45:00",
    read: false,
  },
];

export default function MonitoringPage() {
  const [activityLogs] = useState<ActivityLog[]>(mockActivityLogs);
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");

  const filteredLogs = activityLogs.filter((log) => {
    const matchesSearch =
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entityId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || log.status === statusFilter;
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    return matchesSearch && matchesStatus && matchesAction;
  });

  const unreadAlerts = alerts.filter((alert) => !alert.read).length;
  const criticalAlerts = alerts.filter(
    (alert) => alert.type === "critical"
  ).length;

  const markAsRead = (id: string) => {
    setAlerts(
      alerts.map((alert) =>
        alert.id === id ? { ...alert, read: true } : alert
      )
    );
  };

  const markAllAsRead = () => {
    setAlerts(alerts.map((alert) => ({ ...alert, read: true })));
  };

  return (
    <div className="space-y-4 p-4 pt-6 md:p-8">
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
          />

          <AlertsCard
            alerts={alerts}
            onMarkAsRead={markAsRead}
            onMarkAllAsRead={markAllAsRead}
          />
        </div>
      </div>
    </div>
  );
}
