"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle,
  XCircle,
  Calendar,
  User,
  DollarSign,
  Building2,
  Tag,
  FileText,
} from "lucide-react";

type Transaction = {
  id: string;
  type: "Income" | "Expense" | "Transfer";
  amount: number;
  category: string;
  account: string;
  description: string;
  createdBy: string;
  createdAt: string;
  priority: "High" | "Medium" | "Low";
};

type ApproveRejectModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction;
  onApprove: (id: string, comment: string) => void;
  onReject: (id: string, comment: string) => void;
};

export function ApproveRejectModal({
  open,
  onOpenChange,
  transaction,
  onApprove,
  onReject,
}: ApproveRejectModalProps) {
  const [comment, setComment] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApprove = () => {
    setIsProcessing(true);
    setTimeout(() => {
      onApprove(transaction.id, comment);
      setComment("");
      setIsProcessing(false);
    }, 500);
  };

  const handleReject = () => {
    if (!comment.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      onReject(transaction.id, comment);
      setComment("");
      setIsProcessing(false);
    }, 500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Review Transaction</DialogTitle>
          <DialogDescription>
            Review the transaction details and approve or reject with comments
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 pr-4">
            {/* Transaction ID and Priority */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transaction ID</p>
                <p className="text-lg font-semibold">{transaction.id}</p>
              </div>
              <Badge
                variant={
                  transaction.priority === "High"
                    ? "destructive"
                    : transaction.priority === "Medium"
                    ? "default"
                    : "secondary"
                }
              >
                {transaction.priority} Priority
              </Badge>
            </div>

            <Separator />

            {/* Transaction Details Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tag className="h-4 w-4" />
                  <span>Type</span>
                </div>
                <Badge
                  variant={
                    transaction.type === "Income"
                      ? "default"
                      : transaction.type === "Expense"
                      ? "secondary"
                      : "outline"
                  }
                  className="text-base"
                >
                  {transaction.type}
                </Badge>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>Amount</span>
                </div>
                <p className="text-2xl font-bold">
                  ${transaction.amount.toLocaleString()}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  <span>Category</span>
                </div>
                <p className="text-base font-medium">{transaction.category}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  <span>Account</span>
                </div>
                <p className="text-base font-medium">{transaction.account}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Created By</span>
                </div>
                <p className="text-base font-medium">{transaction.createdBy}</p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Date</span>
                </div>
                <p className="text-base font-medium">{transaction.createdAt}</p>
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <FileText className="h-4 w-4" />
                <span>Description</span>
              </div>
              <p className="rounded-md bg-muted p-3 text-sm leading-relaxed">
                {transaction.description}
              </p>
            </div>

            <Separator />

            {/* Comment Section */}
            <div className="space-y-2">
              <Label htmlFor="comment">Comments / Notes</Label>
              <Textarea
                id="comment"
                placeholder="Add your comments or reason for approval/rejection..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                Comments are required for rejection. Optional for approval.
              </p>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isProcessing}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={isProcessing}
            className="w-full sm:w-auto"
          >
            <XCircle className="mr-2 h-4 w-4" />
            Reject
          </Button>
          <Button
            onClick={handleApprove}
            disabled={isProcessing}
            className="w-full sm:w-auto"
          >
            <CheckCircle className="mr-2 h-4 w-4" />
            Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
