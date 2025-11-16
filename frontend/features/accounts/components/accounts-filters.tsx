import { Filter, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AccountTypeChoices } from "@/client";

const STATUS_FILTERS = [
  { value: "all", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
] as const;

const TYPE_FILTERS: { value: AccountTypeChoices | "all"; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "ASSET", label: "Asset" },
  { value: "LIABILITY", label: "Liability" },
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
];

export type AccountsFiltersState = {
  search: string;
  type: AccountTypeChoices | "all";
  status: "all" | "active" | "inactive";
};

export type AccountsFiltersProps = {
  filters: AccountsFiltersState;
  onFiltersChange: (patch: Partial<AccountsFiltersState>) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
  hasChanges: boolean;
  hasAppliedFilters: boolean;
  onAddAccount: () => void;
};

export function AccountsFilters({
  filters,
  onFiltersChange,
  onApplyFilters,
  onResetFilters,
  hasChanges,
  hasAppliedFilters,
  onAddAccount,
}: AccountsFiltersProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search accounts..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            className="pl-9"
          />
        </div>

        <Select
          value={filters.type}
          onValueChange={(value: AccountTypeChoices | "all") =>
            onFiltersChange({ type: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Account Type" />
            </div>
          </SelectTrigger>
          <SelectContent>
            {TYPE_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.status}
          onValueChange={(value: "all" | "active" | "inactive") =>
            onFiltersChange({ status: value })
          }
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          className="sm:w-auto"
          onClick={onApplyFilters}
          disabled={!hasChanges}
        >
          Apply
        </Button>

        <Button
          type="button"
          variant="outline"
          className="sm:w-auto"
          onClick={onResetFilters}
          disabled={!hasAppliedFilters && !hasChanges}
        >
          Reset
        </Button>
      </div>

      <Button onClick={onAddAccount} className="gap-2">
        <Plus className="h-4 w-4" />
        Add Account
      </Button>
    </div>
  );
}
