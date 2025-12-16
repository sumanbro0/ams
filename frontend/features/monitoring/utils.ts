import type { AlertSchema, ActivityLogSchema, SeverityChoices } from "@/client";

/**
 * Format timestamp to display format
 */
export function formatTimestamp(dateString: string): string {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).replace(",", "");
}

/**
 * Get user display name from user object
 */
export function getUserDisplayName(
  user: { first_name?: string | null; last_name?: string | null; username?: string } | null | undefined
): string {
  if (!user) return "System";
  const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim();
  return fullName || user.username || "Unknown";
}

/**
 * Map is_success to status string
 */
export function getStatusFromSuccess(isSuccess: boolean): "success" | "failed" | "pending" {
  if (isSuccess === true) return "success";
  if (isSuccess === false) return "failed";
  return "pending";
}

/**
 * Map severity to alert type
 */
export function severityToAlertType(
  severity: SeverityChoices
): "critical" | "warning" | "info" {
  switch (severity) {
    case "CRITICAL":
      return "critical";
    case "WARNING":
      return "warning";
    case "INFO":
      return "info";
    default:
      return "info";
  }
}

/**
 * Get unique actions from activity logs for filter dropdown
 */
export function getUniqueActions(logs: ActivityLogSchema[]): string[] {
  const actions = new Set(logs.map((log) => log.action));
  return Array.from(actions).sort();
}
