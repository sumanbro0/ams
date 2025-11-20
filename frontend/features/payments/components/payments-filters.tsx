import { useMemo } from "react";
import { Check, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type PaymentTypeFilter = "all" | "invoice" | "bill";
export type PaymentMethodFilter =
  | "all"
  | "Bank Transfer"
  | "Credit Card"
  | "Check"
  | "Cash";

export type PaymentsFiltersState = {
  search: string;
  type: PaymentTypeFilter;
  method: PaymentMethodFilter;
};

type PaymentsFiltersProps = {
  filters: PaymentsFiltersState;
  onFiltersChange: (patch: Partial<PaymentsFiltersState>) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  hasChanges: boolean;
  hasAppliedFilters: boolean;
};

const TYPE_OPTIONS: { value: PaymentTypeFilter; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "invoice", label: "Invoice Payments" },
  { value: "bill", label: "Bill Payments" },
];

const METHOD_OPTIONS: { value: PaymentMethodFilter; label: string }[] = [
  { value: "all", label: "All Methods" },
  { value: "Bank Transfer", label: "Bank Transfer" },
  { value: "Credit Card", label: "Credit Card" },
  { value: "Check", label: "Check" },
  { value: "Cash", label: "Cash" },
];

export function PaymentsFilters({
  filters,
  onFiltersChange,
  onApplyFilters,
  onResetFilters,
  hasChanges,
  hasAppliedFilters,
}: PaymentsFiltersProps) {
  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== "" ||
      filters.type !== "all" ||
      filters.method !== "all"
    );
  }, [filters]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search payments..."
            value={filters.search}
            onChange={(event) =>
              onFiltersChange({ search: event.target.value })
            }
            className="pl-10"
          />
        </div>

        <Select
          value={filters.type}
          onValueChange={(value: PaymentTypeFilter) =>
            onFiltersChange({ type: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Payment Type" />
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
          onValueChange={(value: PaymentMethodFilter) =>
            onFiltersChange({ method: value })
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
        <Button onClick={onApplyFilters} disabled={!hasChanges}>
          <Check className="mr-2 h-4 w-4" />
          Apply
        </Button>
        <Button
          variant="outline"
          onClick={onResetFilters}
          disabled={!hasAppliedFilters && !hasChanges}
        >
          <X className="mr-2 h-4 w-4" />
          Reset Filters
        </Button>
      </div>
    </div>
  );
}
