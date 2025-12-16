import React from "react";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { notFound } from "next/navigation";
import AuthProvider from "@/components/layouts/auth-provider";

const DashboardLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ role: string }>;
}) => {
  const { role } = await params;
  if (!["manager", "accountant", "customer"].includes(role)) {
    notFound();
  }
  return (
    <AuthProvider
      role={
        role === "manager"
          ? "MANAGER"
          : role === "accountant"
          ? "ACCOUNTANT"
          : "CUSTOMER"
      }
    >
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" role={role} />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 p-4 md:p-8 ">
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AuthProvider>
  );
};

export default DashboardLayout;
