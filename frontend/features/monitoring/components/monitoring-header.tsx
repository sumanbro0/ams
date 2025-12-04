"use client";

export function MonitoringHeader() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Monitoring</h1>
        <p className="text-muted-foreground">
          Track system activity and manage alerts
        </p>
      </div>
    </div>
  );
}
