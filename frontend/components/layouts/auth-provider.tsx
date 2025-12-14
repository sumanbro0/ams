"use client";
import { useAuthStore } from "@/features/auth/use-auth-store";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import PageLoader from "../page-loader";
import "@/lib/interceptor";
import { Role } from "@/client";
import { jwtDecode } from "jwt-decode";
import { toast } from "sonner";

export default function AuthProvider({
  children,
  role,
}: {
  children: React.ReactNode;
  role: Role;
}) {
  const router = useRouter();
  const accessToken = useAuthStore((s) => s.accessToken);
  const isLoading = useAuthStore((s) => s._isHydrating);
  const logOut = useAuthStore((s) => s.logout);
  const pathName = usePathname();

  useEffect(() => {
    if (!accessToken && pathName !== "/login" && !isLoading) {
      router.replace("/login");
    }
    if (role && accessToken) {
      const decoded = jwtDecode<JwtPayload>(accessToken);
      console.log(decoded);
      if (decoded.role !== role) {
        logOut();
        toast.error("You are not authorized to access this page");
        router.replace("/login");
      }
    }
  }, [accessToken, pathName, isLoading, router, role, logOut]);

  if (isLoading || !accessToken || !role) return <PageLoader />;

  return <>{children}</>;
}
