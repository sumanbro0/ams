"use client";

import * as React from "react";
import { CalendarIcon, Download, Loader2, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ReportHeaderProps {
  onExport: () => void;
  isExporting?: boolean;
  onGenerate: (dateRange: { from: string; to: string }) => void;
  isGenerating?: boolean;
  initialDateRange?: { from: string; to: string };
  canExport?: boolean;
}

export function ReportHeader({
  onExport,
  isExporting = false,
  onGenerate,
  isGenerating = false,
  initialDateRange,
  canExport = true,
}: ReportHeaderProps) {
  const [date, setDate] = React.useState<DateRange | undefined>(() => {
    if (initialDateRange) {
      return {
        from: new Date(initialDateRange.from),
        to: new Date(initialDateRange.to),
      };
    }
    return {
      from: new Date(new Date().getFullYear(), 0, 1),
      to: new Date(),
    };
  });

  const handleGenerate = () => {
    if (date?.from && date?.to) {
      onGenerate({
        from: format(date.from, "yyyy-MM-dd"),
        to: format(date.to, "yyyy-MM-dd"),
      });
    }
  };

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Financial Report</h1>
        <p className="text-muted-foreground">
          Overview of your financial performance.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="grid gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[260px] justify-start text-left font-normal",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date?.from ? (
                  date.to ? (
                    <>
                      {format(date.from, "LLL dd, y")} -{" "}
                      {format(date.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(date.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                autoFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={setDate}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
        <Button
          onClick={handleGenerate}
          disabled={isGenerating || !date?.from || !date?.to}
        >
          {isGenerating ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          {isGenerating ? "Generating..." : "Generate"}
        </Button>
        {canExport && (
          <Button onClick={onExport} disabled={isExporting}>
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            {isExporting ? "Exporting..." : "Export PDF"}
          </Button>
        )}
      </div>
    </div>
  );
}
