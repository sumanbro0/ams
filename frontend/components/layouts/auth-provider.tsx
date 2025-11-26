"use client";
import { useAuthStore } from "@/features/auth/use-auth-store";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import PageLoader from "../page-loader";
import "@/lib/interceptor";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const isLoading = useAuthStore((s) => s._isHydrating);
  const pathName = usePathname();

  useEffect(() => {
    if (!accessToken && pathName !== "/login" && !isLoading) {
      router.replace("/login");
    }
  }, [accessToken, pathName, isLoading, router]);

  if (isLoading || !accessToken) return <PageLoader />;

  return <>{children}</>;
}
