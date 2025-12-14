"use client";

import * as React from "react";
import {
  IconChartBar,
  IconDatabase,
  IconArrowsExchange,
  IconFileInvoice,
  IconReceipt,
  IconCreditCard,
  IconLayoutDashboard,
  IconProgressCheck,
  IconDeviceHeartMonitor,
} from "@tabler/icons-react";

import { NavMain } from "@/components/nav-main";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Logo from "./logo";
import { VerifiedIcon } from "lucide-react";
import { usePermissionCheck } from "@/hooks/use-permissions";
import { useSidebarCounts } from "@/hooks/use-sidebar-counts";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
};

export function AppSidebar({
  role,
  ...props
}: React.ComponentProps<typeof Sidebar> & { role: string }) {
  const { hasPermission } = usePermissionCheck();
  const counts = useSidebarCounts();

  const navItems = React.useMemo(() => {
    const items: Array<{
      title: string;
      url: string;
      icon: any;
      show: boolean;
      count?: number;
      hasNewUpdates?: boolean;
    }> = [
      {
        title: "Dashboard",
        url: `/${role}/dashboard`,
        icon: IconLayoutDashboard,
        show: true, // Always show dashboard
      },
    ];

    // Accounts - requires view_account
    if (
      hasPermission("account.view_account") ||
      hasPermission("view_account")
    ) {
      items.push({
        title: "Accounts",
        url: `/${role}/accounts`,
        icon: IconDatabase,
        show: true,
      });
    }

    // Transactions - requires view_transaction
    if (
      hasPermission("transaction.view_transaction") ||
      hasPermission("view_transaction")
    ) {
      items.push({
        title: "Transactions",
        url: `/${role}/transactions`,
        icon: IconArrowsExchange,
        show: true,
      });
    }

    // Bills - requires view_bill
    if (hasPermission("billing.view_bill") || hasPermission("view_bill")) {
      items.push({
        title: "Bills",
        url: `/${role}/bills`,
        icon: IconFileInvoice,
        show: true,
      });
    }

    // Invoices - requires view_invoice
    if (
      hasPermission("billing.view_invoice") ||
      hasPermission("view_invoice")
    ) {
      items.push({
        title: "Invoices",
        url: `/${role}/invoices`,
        icon: IconReceipt,
        show: true,
      });
    }

    // Approvals - requires change_transaction (to approve)
    if (
      hasPermission("transaction.change_transaction") ||
      hasPermission("change_transaction")
    ) {
      items.push({
        title: "Approvals",
        url: `/${role}/approvals`,
        icon: IconProgressCheck,
        show: true,
        count: counts.pending_approvals,
      });
    }

    // Monitoring - requires view_activitylog
    if (
      hasPermission("monitor.view_activitylog") ||
      hasPermission("view_activitylog")
    ) {
      items.push({
        title: "Monitoring",
        url: `/${role}/monitoring`,
        icon: IconDeviceHeartMonitor,
        show: true,
        count: counts.unread_alerts,
      });
    }

    return items.filter((item) => item.show);
  }, [role, hasPermission, counts]);

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <Logo className="size-5!" />
                <span className="text-base font-semibold">Forge AMS</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
        {/* <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>
    </Sidebar>
  );
}
