"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  CalendarIcon,
  FileText,
  FileSpreadsheet,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type GenerateReportModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function GenerateReportModal({
  open,
  onOpenChange,
}: GenerateReportModalProps) {
  const [formData, setFormData] = useState({
    reportType: "",
    dateRange: {
      from: new Date(2024, 0, 1),
      to: new Date(2024, 5, 30),
    },
    exportFormat: "pdf",
    includeCharts: true,
  });

  const handleGenerate = () => {
    console.log("Generating report:", formData);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>Generate Report</DialogTitle>
          <DialogDescription>
            Configure and export your financial report
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-180px)] px-6">
          <div className="space-y-6 pb-4">
            <div className="space-y-2">
              <Label htmlFor="reportType">Report Type</Label>
              <Select
                value={formData.reportType}
                onValueChange={(value) =>
                  setFormData({ ...formData, reportType: value })
                }
              >
                <SelectTrigger id="reportType" className="w-full">
                  <SelectValue placeholder="Select report type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="profit-loss">
                    Profit & Loss Statement
                  </SelectItem>
                  <SelectItem value="cash-flow">Cash Flow Statement</SelectItem>
                  <SelectItem value="balance-sheet">Balance Sheet</SelectItem>
                  <SelectItem value="revenue-by-category">
                    Revenue by Category
                  </SelectItem>
                  <SelectItem value="accounts-summary">
                    Accounts Summary
                  </SelectItem>
                  <SelectItem value="tax-summary">Tax Summary</SelectItem>
                  <SelectItem value="invoice-aging">
                    Invoice Aging Report
                  </SelectItem>
                  <SelectItem value="expense-report">Expense Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date Range</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !formData.dateRange && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {formData.dateRange?.from ? (
                      formData.dateRange.to ? (
                        <>
                          {format(formData.dateRange.from, "LLL dd, y")} -{" "}
                          {format(formData.dateRange.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(formData.dateRange.from, "LLL dd, y")
                      )
                    ) : (
                      "Pick a date range"
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={{
                      from: formData.dateRange.from,
                      to: formData.dateRange.to,
                    }}
                    onSelect={(range) =>
                      range?.from &&
                      range?.to &&
                      setFormData({
                        ...formData,
                        dateRange: { from: range.from, to: range.to },
                      })
                    }
                    numberOfMonths={2}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-3">
              <Label>Export Format</Label>
              <RadioGroup
                value={formData.exportFormat}
                onValueChange={(value) =>
                  setFormData({ ...formData, exportFormat: value })
                }
                className="grid grid-cols-3 gap-4"
              >
                <div>
                  <RadioGroupItem
                    value="pdf"
                    id="pdf"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="pdf"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <FileText className="mb-3 h-6 w-6" />
                    <span className="text-sm font-medium">PDF</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="excel"
                    id="excel"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="excel"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <FileSpreadsheet className="mb-3 h-6 w-6" />
                    <span className="text-sm font-medium">Excel</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="csv"
                    id="csv"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="csv"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <FileSpreadsheet className="mb-3 h-6 w-6" />
                    <span className="text-sm font-medium">CSV</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-3 text-sm font-medium">Report Options</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="include-charts"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Include charts and graphs
                  </Label>
                  <input
                    type="checkbox"
                    id="include-charts"
                    checked={formData.includeCharts}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        includeCharts: e.target.checked,
                      })
                    }
                    className="h-4 w-4 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 pb-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleGenerate}>
            <Download className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
