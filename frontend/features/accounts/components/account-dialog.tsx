"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { AccountTypeChoices, AccountSchema } from "@/client";
import { useCreateAccountMutation, useUpdateAccountMutation } from "../use-api";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

type AccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: AccountSchema | null;
};

export function AccountDialog({
  open,
  onOpenChange,
  account,
}: AccountDialogProps) {
  const [formData, setFormData] = useState<
    Omit<AccountSchema, "id" | "balance">
  >({
    name: "",
    number: "",
    account_type: "ASSET",
    category: "",
    opening_balance: 0,
    is_active: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const createAccountMutation = useCreateAccountMutation();
  const updateAccountMutation = useUpdateAccountMutation();

  useEffect(() => {
    if (account) {
      setFormData({
        name: account.name,
        number: account.number,
        account_type: account.account_type,
        category: account.category,
        opening_balance: account.opening_balance,
        is_active: account.is_active,
      });
    } else {
      setFormData({
        name: "",
        number: "",
        account_type: "ASSET",
        category: "",
        opening_balance: 0,
        is_active: true,
      });
    }
    setErrors({});
  }, [account, open]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Account name is required";
    }

    if (!formData.number.trim()) {
      newErrors.number = "Account number is required";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (account) {
      updateAccountMutation.mutate(
        { ...account, ...formData },
        {
          onSuccess: () => {
            onOpenChange(false);
            toast.success("Account updated successfully");
          },
        }
      );
    } else {
      createAccountMutation.mutate(
        { ...formData, id: 0 },
        {
          onSuccess: () => {
            onOpenChange(false);
            toast.success("Account created successfully");
          },
        }
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {account ? "Edit Account" : "Add New Account"}
            </DialogTitle>
            <DialogDescription>
              {account
                ? "Update the account details below."
                : "Fill in the information to create a new account."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-5 py-6">
            {/* Account Name */}
            <div className="grid gap-2">
              <Label htmlFor="account_name">
                Account Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="account_name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Cash on Hand"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            {/* Account Number */}
            <div className="grid gap-2">
              <Label htmlFor="account_number">
                Account Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="account_number"
                value={formData.number}
                onChange={(e) =>
                  setFormData({ ...formData, number: e.target.value })
                }
                placeholder="e.g., ACC-1001"
                className={errors.number ? "border-destructive" : ""}
              />
              {errors.number && (
                <p className="text-sm text-destructive">{errors.number}</p>
              )}
            </div>

            {/* Account Type */}
            <div className="grid gap-2">
              <Label htmlFor="account_type">
                Account Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.account_type || "ASSET"}
                onValueChange={(value: AccountTypeChoices) =>
                  setFormData({ ...formData, account_type: value })
                }
              >
                <SelectTrigger id="account_type" className="w-full">
                  <SelectValue placeholder="Select an account type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ASSET">Asset</SelectItem>
                  <SelectItem value="LIABILITY">Liability</SelectItem>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category */}
            <div className="grid gap-2">
              <Label htmlFor="category">
                Category <span className="text-destructive">*</span>
              </Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                placeholder="e.g., Current Assets"
                className={errors.category ? "border-destructive" : ""}
              />
              {errors.category && (
                <p className="text-sm text-destructive">{errors.category}</p>
              )}
            </div>

            {/* Opening Balance */}
            <div className="grid gap-2">
              <Label htmlFor="balance">Opening Balance</Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                value={formData.opening_balance}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    opening_balance: Number.parseFloat(e.target.value) || 0,
                  })
                }
                placeholder="0.00"
              />
              <p className="text-xs text-muted-foreground">
                Use negative values for liabilities and expenses
              </p>
            </div>

            {/* Active Status */}
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label htmlFor="is_active" className="text-base">
                  Active Status
                </Label>
                <p className="text-sm text-muted-foreground">
                  Inactive accounts won&apos;t appear in transaction forms
                </p>
              </div>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              disabled={
                createAccountMutation.isPending ||
                updateAccountMutation.isPending
              }
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createAccountMutation.isPending ||
                updateAccountMutation.isPending
              }
            >
              {createAccountMutation.isPending ||
              updateAccountMutation.isPending ? (
                <Spinner />
              ) : account ? (
                "Save Changes"
              ) : (
                "Create Account"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
