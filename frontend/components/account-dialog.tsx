"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

type AccountType = "asset" | "liability" | "income" | "expense"

type Account = {
  id: string
  account_name: string
  account_number: string
  account_type: AccountType
  category: string
  balance: number
  is_active: boolean
}

type AccountDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  account: Account | null
  onSave: (account: Account) => void
}

export function AccountDialog({ open, onOpenChange, account, onSave }: AccountDialogProps) {
  const [formData, setFormData] = useState<Omit<Account, "id">>({
    account_name: "",
    account_number: "",
    account_type: "asset",
    category: "",
    balance: 0,
    is_active: true,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (account) {
      setFormData({
        account_name: account.account_name,
        account_number: account.account_number,
        account_type: account.account_type,
        category: account.category,
        balance: account.balance,
        is_active: account.is_active,
      })
    } else {
      setFormData({
        account_name: "",
        account_number: "",
        account_type: "asset",
        category: "",
        balance: 0,
        is_active: true,
      })
    }
    setErrors({})
  }, [account, open])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.account_name.trim()) {
      newErrors.account_name = "Account name is required"
    }

    if (!formData.account_number.trim()) {
      newErrors.account_number = "Account number is required"
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    const savedAccount: Account = {
      id: account?.id || "",
      ...formData,
    }

    onSave(savedAccount)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{account ? "Edit Account" : "Add New Account"}</DialogTitle>
            <DialogDescription>
              {account ? "Update the account details below." : "Fill in the information to create a new account."}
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
                value={formData.account_name}
                onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
                placeholder="e.g., Cash on Hand"
                className={errors.account_name ? "border-destructive" : ""}
              />
              {errors.account_name && <p className="text-sm text-destructive">{errors.account_name}</p>}
            </div>

            {/* Account Number */}
            <div className="grid gap-2">
              <Label htmlFor="account_number">
                Account Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="account_number"
                value={formData.account_number}
                onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
                placeholder="e.g., ACC-1001"
                className={errors.account_number ? "border-destructive" : ""}
              />
              {errors.account_number && <p className="text-sm text-destructive">{errors.account_number}</p>}
            </div>

            {/* Account Type */}
            <div className="grid gap-2">
              <Label htmlFor="account_type">
                Account Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.account_type}
                onValueChange={(value: AccountType) => setFormData({ ...formData, account_type: value })}
              >
                <SelectTrigger id="account_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asset">Asset</SelectItem>
                  <SelectItem value="liability">Liability</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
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
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g., Current Assets"
                className={errors.category ? "border-destructive" : ""}
              />
              {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>

            {/* Opening Balance */}
            <div className="grid gap-2">
              <Label htmlFor="balance">Opening Balance</Label>
              <Input
                id="balance"
                type="number"
                step="0.01"
                value={formData.balance}
                onChange={(e) => setFormData({ ...formData, balance: Number.parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
              />
              <p className="text-xs text-muted-foreground">Use negative values for liabilities and expenses</p>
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
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{account ? "Save Changes" : "Create Account"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
