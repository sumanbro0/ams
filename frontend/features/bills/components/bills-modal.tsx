"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { BillCreateSchema, BillSchema } from "@/client";
import { useCreateBillMutation, useUpdateBillMutation } from "../use-api";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

type BillModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bill: BillSchema | null;
};

export function BillModal({ open, onOpenChange, bill }: BillModalProps) {
  const createBillMutation = useCreateBillMutation();
  const updateBillMutation = useUpdateBillMutation();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BillCreateSchema>({
    defaultValues: {
      bill_number: `BILL-${Date.now().toString().slice(-6)}`,
      vendor_name: "",
      amount: 0,
      status: "unpaid",
      note: "",
      due_date: new Date().toISOString().split("T")[0],
      issue_date: new Date().toISOString().split("T")[0],
    },
  });

  // useEffect(() => {
  //   if (bill) {
  //     reset({
  //       bill_number: bill.bill_number,
  //       vendor_name: bill.vendor_name,
  //       amount: bill.amount,
  //       status: bill.status,
  //       note: bill.note || "",
  //       due_date: bill.due_date,
  //       issue_date: bill.issue_date,
  //     });
  //   } else {
  //     reset({
  //       bill_number: `BILL-${Date.now().toString().slice(-6)}`,
  //       vendor_name: "",
  //       amount: 0,
  //       status: "unpaid",
  //       note: "",
  //       due_date: new Date().toISOString().split("T")[0],
  //       issue_date: new Date().toISOString().split("T")[0],
  //     });
  //   }
  // }, [bill, reset]);

  const onFormSubmit = (data: BillCreateSchema) => {
    const formattedData = {
      ...data,
      due_date: new Date(data.due_date).toISOString().split("T")[0],
      issue_date: new Date(data.issue_date).toISOString().split("T")[0],
    };

    console.log("Formatted", formattedData.due_date);
    if (bill) {
      updateBillMutation.mutate(
        { id: bill.id, data: formattedData },
        {
          onSuccess: () => {
            toast.success("Bill updated successfully");
            onOpenChange(false);
          },
          onError: (error) => {
            toast.error(error.message);
          },
        }
      );
    } else {
      createBillMutation.mutate(formattedData, {
        onSuccess: () => {
          toast.success("Bill created successfully");
          onOpenChange(false);
        },
        onError: (error) => {
          toast.error(error.message);
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle>{bill ? "Edit Bill" : "Add Bill"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)} className="flex flex-col">
          <ScrollArea
            className="flex-1 px-6"
            style={{ maxHeight: "calc(90vh - 140px)" }}
          >
            <FieldGroup className="space-y-6 pb-6">
              <FieldSet>
                <FieldLegend>Bill Information</FieldLegend>

                <FieldGroup className="grid gap-6 md:grid-cols-2">
                  <Controller
                    name="bill_number"
                    control={control}
                    rules={{ required: "Bill number is required" }}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="billNumber">
                          Bill Number
                        </FieldLabel>
                        <FieldContent>
                          <Input id="billNumber" {...field} />
                          {errors.bill_number && (
                            <FieldError
                              errors={[{ message: errors.bill_number.message }]}
                            />
                          )}
                        </FieldContent>
                      </Field>
                    )}
                  />

                  <Controller
                    name="vendor_name"
                    control={control}
                    rules={{ required: "Vendor name is required" }}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="vendor_name">
                          Vendor Name
                        </FieldLabel>
                        <FieldContent>
                          <Input
                            id="vendor_name"
                            placeholder="Enter vendor name"
                            {...field}
                          />
                          {errors.vendor_name && (
                            <FieldError
                              errors={[{ message: errors.vendor_name.message }]}
                            />
                          )}
                        </FieldContent>
                      </Field>
                    )}
                  />

                  <Controller
                    name="amount"
                    control={control}
                    rules={{ required: "Amount is required" }}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="amount">Amount</FieldLabel>
                        <FieldContent>
                          <Input
                            id="amount"
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            {...field}
                            onChange={(e) =>
                              field.onChange(parseFloat(e.target.value) || 0)
                            }
                          />
                          {errors.amount && (
                            <FieldError
                              errors={[{ message: errors.amount.message }]}
                            />
                          )}
                        </FieldContent>
                      </Field>
                    )}
                  />

                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="status">Status</FieldLabel>
                        <FieldContent>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger id="status" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="unpaid">Unpaid</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="overdue">Overdue</SelectItem>
                              <SelectItem value="cancelled">
                                Cancelled
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </FieldContent>
                      </Field>
                    )}
                  />

                  <Controller
                    name="issue_date"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="issue_date">Issue Date</FieldLabel>
                        <FieldContent>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? (
                                  format(new Date(field.value), "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={new Date(field.value)}
                                onSelect={(date) => field.onChange(date)}
                              />
                            </PopoverContent>
                          </Popover>
                        </FieldContent>
                      </Field>
                    )}
                  />

                  <Controller
                    name="due_date"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="due_date">Due Date</FieldLabel>
                        <FieldContent>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value ? (
                                  format(new Date(field.value), "PPP")
                                ) : (
                                  <span>Pick a date</span>
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={new Date(field.value)}
                                onSelect={(date) => field.onChange(date)}
                              />
                            </PopoverContent>
                          </Popover>
                        </FieldContent>
                      </Field>
                    )}
                  />
                </FieldGroup>

                <FieldGroup className="mt-6">
                  <Controller
                    name="note"
                    control={control}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel htmlFor="notes">Notes</FieldLabel>
                        <FieldDescription>
                          Additional notes about this bill
                        </FieldDescription>
                        <FieldContent>
                          <Textarea
                            id="note"
                            placeholder="Additional notes about this bill..."
                            rows={4}
                            {...field}
                            value={field.value?.toString()}
                          />
                        </FieldContent>
                      </Field>
                    )}
                  />
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </ScrollArea>

          <DialogFooter className="px-6 pb-6 pt-4 border-t">
            <div className="flex gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  createBillMutation.isPending || updateBillMutation.isPending
                }
              >
                {createBillMutation.isPending ||
                updateBillMutation.isPending ? (
                  <Spinner />
                ) : null}
                {bill ? "Save" : "Create"} Bill
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
