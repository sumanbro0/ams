"use client";

import { Control, FieldErrors, useFieldArray } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2 } from "lucide-react";
import { InvoiceFormData, InvoiceItem } from "../../types";
import { UseFormSetValue } from "react-hook-form";

interface InvoiceItemsFieldsProps {
  control: Control<InvoiceFormData>;
  errors: FieldErrors<InvoiceFormData>;
  items: InvoiceItem[];
  setValue: UseFormSetValue<InvoiceFormData>;
}

export function InvoiceItemsFields({
  control,
  errors,
  items,
  setValue,
}: InvoiceItemsFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const handleAddItem = () => {
    append({
      id: Date.now().toString(),
      description: "",
      quantity: 1,
      rate: 0,
      amount: 0,
    });
  };

  const updateItemAmount = (index: number, quantity: number, rate: number) => {
    const amount = quantity * rate;
    setValue(`items.${index}.amount`, amount);
  };

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40%]">Description</TableHead>
            <TableHead className="w-[15%]">Quantity</TableHead>
            <TableHead className="w-[15%]">Rate</TableHead>
            <TableHead className="w-[20%]">Amount</TableHead>
            <TableHead className="w-[10%]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fields.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="text-center text-muted-foreground"
              >
                No items added. Click "Add Item" to get started.
              </TableCell>
            </TableRow>
          ) : (
            fields.map((field, index) => (
              <TableRow key={field.id}>
                <TableCell>
                  <Controller
                    name={`items.${index}.description`}
                    control={control}
                    rules={{ required: "Description is required" }}
                    render={({ field }) => (
                      <Input {...field} placeholder="Item description" />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <Controller
                    name={`items.${index}.quantity`}
                    control={control}
                    rules={{ required: true, min: 1 }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="number"
                        min="1"
                        onChange={(e) => {
                          const quantity = parseFloat(e.target.value) || 0;
                          field.onChange(quantity);
                          const rate = items[index]?.rate || 0;
                          updateItemAmount(index, quantity, rate);
                        }}
                      />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <Controller
                    name={`items.${index}.rate`}
                    control={control}
                    rules={{ required: true, min: 0 }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="number"
                        min="0"
                        step="0.01"
                        onChange={(e) => {
                          const rate = parseFloat(e.target.value) || 0;
                          field.onChange(rate);
                          const quantity = items[index]?.quantity || 0;
                          updateItemAmount(index, quantity, rate);
                        }}
                      />
                    )}
                  />
                </TableCell>
                <TableCell>
                  <span className="font-medium">
                    ${(items[index]?.amount || 0).toFixed(2)}
                  </span>
                </TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <div className="p-4 border-t">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddItem}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>
    </div>
  );
}
