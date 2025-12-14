import { useAuthStore } from "@/features/auth/use-auth-store";
import { jwtDecode } from "jwt-decode";

export function useUserSession(): JwtPayload | null {
  const accessToken = useAuthStore((s) => s.accessToken);
  const isLoading = useAuthStore((s) => s._isHydrating);
  if (!accessToken || isLoading) return null;
  const decoded = jwtDecode<JwtPayload>(accessToken);
  return decoded;
}
