import { useAuthStore } from "@/features/auth/use-auth-store";

/**
 * Hook to access user permissions from auth store
 */
export function usePermissions() {
  const permissions = useAuthStore((state) => state.permissions);
  const isHydrating = useAuthStore((state) => state._isHydrating);
  const gotMe = useAuthStore((state) => state.gotMe);
  return { permissions, isHydrating, gotMe };
}

/**
 * Check if user has a specific permission
 * Supports both full format (app.permission) and short format (permission)
 */
export function hasPermission(
  permission: string,
  permissions: string[]
): boolean {
  // Check exact match first
  if (permissions.includes(permission)) {
    return true;
  }
  // Check if permission ends with the codename (for short format like "view_report")
  return permissions.some(
    (p) => p === permission || p.endsWith(`.${permission}`)
  );
}

/**
 * Check if user has any of the specified permissions
 */
export function hasAnyPermission(
  requiredPermissions: string[],
  permissions: string[]
): boolean {
  return requiredPermissions.some((perm) => permissions.includes(perm));
}

/**
 * Hook that returns permission checking functions
 */
export function usePermissionCheck() {
  const { permissions, isHydrating, gotMe } = usePermissions();

  return {
    isHydrating: isHydrating || !gotMe,
    hasPermission: (permission: string) =>
      hasPermission(permission, permissions),
    hasAnyPermission: (requiredPermissions: string[]) =>
      hasAnyPermission(requiredPermissions, permissions),
  };
}
