import { Check, Filter, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";

const STATUS_FILTERS: { value: InvoiceStatus | "all"; label: string }[] = [
  { value: "all", label: "All Status" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
];

export type InvoicesFiltersState = {
  search: string;
  status: InvoiceStatus | "all";
};

export type InvoicesFiltersProps = {
  filters: InvoicesFiltersState;
  onFiltersChange: (patch: Partial<InvoicesFiltersState>) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  hasChanges: boolean;
  hasAppliedFilters: boolean;
};

export function InvoicesFilters({
  filters,
  onFiltersChange,
  onApplyFilters,
  onResetFilters,
  hasChanges,
  hasAppliedFilters,
}: InvoicesFiltersProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative w-full sm:max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search invoices..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ search: e.target.value })}
          className="pl-9"
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select
          value={filters.status}
          onValueChange={(value: InvoiceStatus | "all") =>
            onFiltersChange({ status: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </div>
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={onApplyFilters}
          disabled={!hasChanges}
        >
          <Check />
          Apply
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full sm:w-auto"
          onClick={onResetFilters}
          disabled={!hasAppliedFilters && !hasChanges}
        >
          <X />
          Reset
        </Button>
      </div>
    </div>
  );
}
