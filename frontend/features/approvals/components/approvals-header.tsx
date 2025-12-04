export function ApprovalsHeader() {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Transaction Approvals
        </h1>
        <p className="text-muted-foreground">
          Review and approve pending transactions
        </p>
      </div>
    </div>
  );
}
