"use client";

import { Control, FieldErrors, useFieldArray, useWatch } from "react-hook-form";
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
import { UseFormSetValue } from "react-hook-form";
import { formatCurrency } from "@/lib/utils";
import { InvoiceCreateSchema } from "@/client";

interface InvoiceItemsFieldsProps {
  control: Control<InvoiceCreateSchema>;
  errors: FieldErrors<InvoiceCreateSchema>;
  setValue: UseFormSetValue<InvoiceCreateSchema>;
}

function InvoiceItemRow({
  index,
  control,
  remove,
}: {
  index: number;
  control: Control<InvoiceCreateSchema>;
  remove: (index: number) => void;
}) {
  const quantity = useWatch({
    control,
    name: `items.${index}.quantity`,
    defaultValue: 1,
  });
  const rate = useWatch({
    control,
    name: `items.${index}.rate`,
    defaultValue: 0,
  });

  const amount = (Number(quantity) || 0) * (Number(rate) || 0);

  return (
    <TableRow>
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
              }}
            />
          )}
        />
      </TableCell>
      <TableCell>
        <span className="font-medium">{formatCurrency(amount)}</span>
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
  );
}

export function InvoiceItemsFields({
  control,
  errors,
  setValue,
}: InvoiceItemsFieldsProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const handleAddItem = () => {
    append({
      description: "",
      quantity: 1,
      rate: 0,
    });
  };

  return (
    <>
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
                <InvoiceItemRow
                  key={field.id}
                  index={index}
                  control={control}
                  remove={remove}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-end">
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
    </>
  );
}
