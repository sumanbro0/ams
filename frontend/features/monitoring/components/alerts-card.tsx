"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  Loader2,
  MoreVertical,
} from "lucide-react";
import type { AlertSchema } from "@/client";
import { formatTimestamp, severityToAlertType } from "../utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";

interface AlertsCardProps {
  alerts: AlertSchema[];
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;

  isDeleting: boolean;
  pendingAlertId?: number | null;
  isMarkingAllAsRead?: boolean;
}

function getAlertIcon(type: "critical" | "warning" | "info") {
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
}

export function AlertsCard({
  alerts,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
  isDeleting,
  pendingAlertId = null,
  isMarkingAllAsRead = false,
}: AlertsCardProps) {
  const unreadCount = alerts.filter((alert) => !alert.is_read).length;
  const isDisabled = isMarkingAllAsRead;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Alerts</CardTitle>
          <CardDescription>System notifications</CardDescription>
        </div>
        {(alerts.length > 0 || unreadCount > 0) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant={"ghost"} size={"icon"}>
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {unreadCount > 0 && (
                <DropdownMenuItem
                  onClick={onMarkAllAsRead}
                  disabled={isMarkingAllAsRead}
                >
                  {isMarkingAllAsRead ? (
                    <Spinner />
                  ) : (
                    `Mark as read (${unreadCount})`
                  )}
                </DropdownMenuItem>
              )}
              {alerts.length > 0 && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    onClearAll();
                  }}
                  disabled={isDeleting}
                >
                  {isDeleting ? <Spinner /> : `Clear All`}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {alerts.map((alert) => {
              const alertType = severityToAlertType(alert.severity);
              const timestamp = formatTimestamp(alert.created_at);
              const message = alert.title
                ? `${alert.title}: ${alert.message}`
                : alert.message;
              return (
                <Card
                  key={alert.id}
                  className={alert.is_read ? "opacity-60" : ""}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {getAlertIcon(alertType)}
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-pretty text-sm font-medium leading-tight">
                            {message}
                          </p>
                          {!alert.is_read && (
                            <Badge className="shrink-0" variant="secondary">
                              New
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {timestamp}
                        </p>
                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onMarkAsRead(alert.id)}
                            disabled={isDisabled || pendingAlertId === alert.id}
                          >
                            <Eye className="mr-1 h-3 w-3" />
                            View
                          </Button>
                          {!alert.is_read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onMarkAsRead(alert.id)}
                              disabled={
                                isDisabled || pendingAlertId === alert.id
                              }
                            >
                              {pendingAlertId === alert.id ? (
                                <>
                                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                  Marking...
                                </>
                              ) : (
                                "Mark read"
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
