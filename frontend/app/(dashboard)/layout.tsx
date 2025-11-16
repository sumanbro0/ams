import AuthProvider from "@/components/layouts/auth-provider";
import React from "react";

const DashboardRootLayout = ({ children }: { children: React.ReactNode }) => {
  return <AuthProvider>{children}</AuthProvider>;
};

export default DashboardRootLayout;
