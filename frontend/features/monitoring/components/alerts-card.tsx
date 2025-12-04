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
import { CheckCircle, XCircle, AlertTriangle, Eye } from "lucide-react";

export type Alert = {
  id: string;
  type: "critical" | "warning" | "info";
  message: string;
  timestamp: string;
  read: boolean;
};

interface AlertsCardProps {
  alerts: Alert[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
}

function getAlertIcon(type: string) {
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
}: AlertsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Alerts</CardTitle>
          <CardDescription>System notifications</CardDescription>
        </div>
        <Button variant="ghost" size="sm" onClick={onMarkAllAsRead}>
          Mark all read
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {alerts.map((alert) => (
              <Card key={alert.id} className={alert.read ? "opacity-60" : ""}>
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
                          onClick={() => onMarkAsRead(alert.id)}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          View
                        </Button>
                        {!alert.read && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onMarkAsRead(alert.id)}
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
  );
}
