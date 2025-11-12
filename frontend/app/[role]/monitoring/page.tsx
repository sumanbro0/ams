"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Bell,
  Eye,
} from "lucide-react";

type ActivityLog = {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  entity: string;
  entityId: string;
  status: "success" | "failed" | "pending";
  ipAddress: string;
  details: string;
};

type Alert = {
  id: string;
  type: "critical" | "warning" | "info";
  message: string;
  timestamp: string;
  read: boolean;
};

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed":
        return <XCircle className="h-4 w-4 text-red-600" />;
      case "pending":
        return <Activity className="h-4 w-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case "info":
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-balance text-3xl font-bold">Monitoring</h1>
        <p className="text-pretty text-muted-foreground">
          Track system activity and manage alerts
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Activity
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activityLogs.length}</div>
            <p className="text-xs text-muted-foreground">Last 24 hours</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread Alerts</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadAlerts}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Critical Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">
              Immediate action needed
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Activity Logs</CardTitle>
            <CardDescription>
              Recent system activities and user actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="Create Invoice">Create Invoice</SelectItem>
                  <SelectItem value="Update Transaction">
                    Update Transaction
                  </SelectItem>
                  <SelectItem value="Delete Bill">Delete Bill</SelectItem>
                  <SelectItem value="Approve Transaction">
                    Approve Transaction
                  </SelectItem>
                  <SelectItem value="Record Payment">Record Payment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap text-sm">
                        {log.timestamp}
                      </TableCell>
                      <TableCell className="font-medium">{log.user}</TableCell>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm">{log.entity}</span>
                          <span className="text-xs text-muted-foreground">
                            {log.entityId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(log.status)}
                          <Badge
                            variant={
                              log.status === "success"
                                ? "default"
                                : log.status === "failed"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {log.status}
                          </Badge>
                        </div>
                      </TableCell>
                      {/* <TableCell className="text-sm text-muted-foreground">
                        {log.ipAddress}
                      </TableCell> */}
                      <TableCell className="text-sm">{log.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Alerts</CardTitle>
              <CardDescription>System notifications</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px]">
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <Card
                    key={alert.id}
                    className={alert.read ? "opacity-60" : ""}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {getAlertIcon(alert.type)}
                        <div className="flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-pretty text-sm font-medium leading-tight">
                              {alert.message}
                            </p>
                            {!alert.read && (
                              <Badge className="shrink-0" variant="secondary">
                                New
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {alert.timestamp}
                          </p>
                          <div className="flex gap-2 pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => markAsRead(alert.id)}
                            >
                              <Eye className="mr-1 h-3 w-3" />
                              View
                            </Button>
                            {!alert.read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markAsRead(alert.id)}
                              >
                                Mark read
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
