import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import AccountsSummarySkeleton from "./account-summary-sk";

export function AccountsTableSkeleton() {
  return (
    <>
      <div className="rounded-lg border bg-card mt-12">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Skeleton className="h-4 w-28" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-40" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-6 w-16 rounded-full" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-32" />
              </TableHead>
              <TableHead className="text-right">
                <Skeleton className="ml-auto h-4 w-20" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-8 w-8 rounded-full" />
              </TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(6)].map((_, index) => (
              <TableRow key={index}>
                <TableCell className="font-mono text-sm">
                  <Skeleton className="h-4 w-28" />
                </TableCell>
                <TableCell className="font-medium">
                  <Skeleton className="h-4 w-40" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-6 w-16 rounded-full" />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell className="text-right font-mono">
                  <Skeleton className="ml-auto h-4 w-20" />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-2 w-2 rounded-full" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-8 w-8 rounded-full" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <AccountsSummarySkeleton />
    </>
  );
}
