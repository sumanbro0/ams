"use client";
import PageLoader from "@/components/page-loader";
import { useAuthStore } from "@/features/auth/use-auth-store";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import React from "react";

export default function Home() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isLoading = useAuthStore((state) => state._isHydrating);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();

  React.useEffect(() => {
    if (isLoading) return;

    const redirect = (path: string) => {
      router.replace(path);
    };

    if (!accessToken) {
      redirect("/login");
      return;
    }

    try {
      const decoded = jwtDecode<JwtPayload>(accessToken);
      const isExpired = decoded.exp && decoded.exp < Date.now() / 1000;

      if (isExpired || !decoded.role) {
        logout();
        redirect("/login");
        return;
      }

      redirect(`/${decoded.role.toLowerCase()}/dashboard`);
    } catch {
      logout();
      redirect("/login");
    }
  }, [accessToken, router, isLoading, logout]);

  return <PageLoader />;
}
