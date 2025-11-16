import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

const AccountsSummarySkeleton = () => {
  return (
    <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Skeleton key={index} className="rounded-lg border bg-card p-4 h-24" />
      ))}
    </div>
  );
};

export default AccountsSummarySkeleton;
