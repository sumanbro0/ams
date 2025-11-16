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

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: (role: string) => [
    {
      title: "Dashboard",
      url: `/${role}/dashboard`,
      icon: IconLayoutDashboard,
    },
    {
      title: "Accounts",
      url: `/${role}/accounts`,
      icon: IconDatabase,
    },
    {
      title: "Transactions",
      url: `/${role}/transactions`,
      icon: IconArrowsExchange,
    },
    {
      title: "Bills",
      url: `/${role}/bills`,
      icon: IconFileInvoice,
    },
    {
      title: "Invoices",
      url: `/${role}/invoices`,
      icon: IconReceipt,
    },
    {
      title: "Payments",
      url: `/${role}/payments`,
      icon: IconCreditCard,
    },
    {
      title: "Reports",
      url: `/${role}/reports`,
      icon: IconChartBar,
    },
    {
      title: "Approvals",
      url: `/${role}/approvals`,
      icon: IconProgressCheck,
    },
    {
      title: "Monitoring",
      url: `/${role}/monitoring`,
      icon: IconDeviceHeartMonitor,
    },
  ],
};

export function AppSidebar({
  role,
  ...props
}: React.ComponentProps<typeof Sidebar> & { role: string }) {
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
                <span className="text-base font-semibold">Account Manager</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain("manager")} />
        {/* <NavSecondary items={data.navSecondary} className="mt-auto" /> */}
      </SidebarContent>
    </Sidebar>
  );
}
