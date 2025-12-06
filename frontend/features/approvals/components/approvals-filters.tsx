"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Search, X, Filter } from "lucide-react";
import type { DateRange } from "react-day-picker";
import type { PaymentMethod, TransactionType } from "@/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type ApprovalsFiltersState = {
  search: string;
  type: "all" | TransactionType;
  method: "all" | PaymentMethod;
  dateRange: DateRange;
};

const TYPE_OPTIONS: { value: "all" | TransactionType; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "deposit", label: "Deposit" },
  { value: "withdraw", label: "Withdraw" },
];

const METHOD_OPTIONS: { value: "all" | PaymentMethod; label: string }[] = [
  { value: "all", label: "All Methods" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "esewa", label: "eSewa" },
  { value: "khalti", label: "Khalti" },
  { value: "fonepay", label: "Fonepay" },
  { value: "imepay", label: "IMEpay" },
  { value: "connect_ips", label: "Connect IPS" },
  { value: "other", label: "Other" },
];

type ApprovalsFiltersProps = {
  filters: ApprovalsFiltersState;
  onLocalFiltersChange: (patch: Partial<ApprovalsFiltersState>) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
};

export function ApprovalsFilters({
  filters,
  onLocalFiltersChange,
  onApplyFilters,
  onResetFilters,
}: ApprovalsFiltersProps) {
  const hasDateSelection = Boolean(
    filters.dateRange.from || filters.dateRange.to
  );
  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== "" ||
      filters.type !== "all" ||
      filters.method !== "all" ||
      hasDateSelection
    );
  }, [filters, hasDateSelection]);

  const dateLabel = useMemo(() => {
    if (filters.dateRange.from && filters.dateRange.to) {
      return `${format(filters.dateRange.from, "MMM dd, yyyy")} - ${format(
        filters.dateRange.to,
        "MMM dd, yyyy"
      )}`;
    }
    if (filters.dateRange.from) {
      return format(filters.dateRange.from, "MMM dd, yyyy");
    }
    return "Select date range";
  }, [filters.dateRange]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by description, category, or voucher"
            value={filters.search}
            onChange={(event) =>
              onLocalFiltersChange({ search: event.target.value })
            }
            className="pl-10"
          />
        </div>
        <Select
          value={filters.type}
          onValueChange={(value: "all" | TransactionType) =>
            onLocalFiltersChange({ type: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.method}
          onValueChange={(value: "all" | PaymentMethod) =>
            onLocalFiltersChange({ method: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Payment Method" />
          </SelectTrigger>
          <SelectContent>
            {METHOD_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal",
                hasDateSelection ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {dateLabel}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="range"
              numberOfMonths={2}
              selected={filters.dateRange}
              onSelect={(range) =>
                onLocalFiltersChange({
                  dateRange: range ?? { from: undefined, to: undefined },
                })
              }
              initialFocus
            />
            {hasDateSelection && (
              <div className="border-t p-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={() =>
                    onLocalFiltersChange({
                      dateRange: { from: undefined, to: undefined },
                    })
                  }
                >
                  <X className="mr-2 h-4 w-4" /> Clear range
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
        <Button onClick={onApplyFilters}>
          <Filter className="mr-2 h-4 w-4" />
          Apply Filters
        </Button>
        <Button
          variant="outline"
          onClick={onResetFilters}
          disabled={!hasActiveFilters}
        >
          Reset Filters
        </Button>
      </div>
    </div>
  );
}
