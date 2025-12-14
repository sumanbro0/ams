"use client";

import { Button } from "@/components/ui/button";
import { useCheckAlerts } from "../use-api";
import { Spinner } from "@/components/ui/spinner";

export function MonitoringHeader() {
  const checkAlertsMutation = useCheckAlerts();
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Monitoring</h1>
        <p className="text-muted-foreground">
          Track system activity and manage alerts
        </p>
      </div>
      <Button
        onClick={() => checkAlertsMutation.mutate()}
        disabled={checkAlertsMutation.isPending}
      >
        {checkAlertsMutation.isPending ? <Spinner /> : "Check Alerts"}
      </Button>
    </div>
  );
}
