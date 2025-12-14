import { AxiosError } from "axios";
import { toast } from "sonner";

export type ErrorType =
  | "FORBIDDEN"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "BAD_REQUEST"
  | "SERVER_ERROR"
  | "NETWORK_ERROR"
  | "UNKNOWN";

export interface ErrorInfo {
  type: ErrorType;
  statusCode?: number;
  message: string;
  originalError: unknown;
}

/**
 * Detect the type of error from an unknown error object
 */
export function getErrorType(error: unknown): ErrorType {
  if (error instanceof AxiosError) {
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ERR_NETWORK" ||
      !error.response
    ) {
      return "NETWORK_ERROR";
    }

    const status = error.response?.status;
    if (status === 403) return "FORBIDDEN";
    if (status === 401) return "UNAUTHORIZED";
    if (status === 404) return "NOT_FOUND";
    if (status === 400) return "BAD_REQUEST";
    if (status >= 500) return "SERVER_ERROR";
  }

  return "UNKNOWN";
}

/**
 * Extract user-friendly error message from error
 */
export function getErrorMessage(
  error: unknown,
  defaultMessage?: string
): string {
  if (typeof error === "string") {
    return error;
  }
  if (error && typeof error === "object" && "detail" in error) {
    if (Array.isArray(error.detail)) {
      return (
        error.detail[0]?.msg ||
        error.detail[0]?.message ||
        String(error.detail[0])
      );
    }
    if (typeof error.detail === "string") {
      return error.detail;
    }
  }

  if (error instanceof AxiosError) {
    const response = error.response;

    // Try to get error detail from response
    if (response?.data) {
      const data = response.data as any;

      // Django Ninja / Pydantic error format
      if (data.detail) {
        if (typeof data.detail === "string") {
          return data.detail;
        }
        if (Array.isArray(data.detail)) {
          return data.detail
            .map((err: any) => {
              if (err.loc) {
                return `${err.loc.join(".")}: ${
                  err.msg || err.message || String(err)
                }`;
              }
              return err.msg || err.message || String(err);
            })
            .join("; ");
        }
        if (typeof data.detail === "object") {
          return JSON.stringify(data.detail);
        }
      }

      // Standard error message
      if (data.message) {
        return data.message;
      }
    }

    // Network errors
    if (error.code === "ECONNABORTED") {
      return "Request timeout. Please try again.";
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
      return "Network error. Please check your internet connection.";
    }

    // Status code based messages
    const status = error.response?.status;
    if (status === 403) {
      return "You don't have permission to perform this action.";
    }
    if (status === 401) {
      return "Your session has expired. Please log in again.";
    }
    if (status === 404) {
      return "The requested resource was not found.";
    }
    if (status === 400) {
      return "Invalid request. Please check your input.";
    }
    if (status && status >= 500) {
      return "Server error. Please try again later.";
    }

    return error.message || "An error occurred";
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === "object" && "message" in error) {
    return String(error.message);
  }

  return defaultMessage || "An unknown error occurred";
}

/**
 * Get comprehensive error information
 */
export function getErrorInfo(error: unknown): ErrorInfo {
  const type = getErrorType(error);
  const message = getErrorMessage(error);

  let statusCode: number | undefined;
  if (error instanceof AxiosError) {
    statusCode = error.response?.status;
  }

  return {
    type,
    statusCode,
    message,
    originalError: error,
  };
}

/**
 * Determine if error should show a toast notification
 */
export function shouldShowErrorToast(
  error: unknown,
  suppressToast?: boolean
): boolean {
  if (suppressToast) return false;

  const errorInfo = getErrorInfo(error);

  // Don't show toast for 401 (handled by interceptor) or if already handled
  if (errorInfo.type === "UNAUTHORIZED") {
    return false;
  }

  return true;
}

/**
 * Handle API error with appropriate user feedback
 */
export function handleApiError(
  error: unknown,
  options?: {
    suppressToast?: boolean;
    customMessage?: string;
    onError?: (errorInfo: ErrorInfo) => void;
  }
): ErrorInfo {
  const errorInfo = getErrorInfo(error);

  // Call custom error handler if provided
  if (options?.onError) {
    options.onError(errorInfo);
  }

  // Show toast notification if appropriate
  if (shouldShowErrorToast(error, options?.suppressToast)) {
    const message = options?.customMessage || errorInfo.message;

    // Different toast styles based on error type
    switch (errorInfo.type) {
      case "FORBIDDEN":
        toast.error(message, {
          description: "You don't have the required permissions.",
        });
        break;
      case "NOT_FOUND":
        toast.error(message);
        break;
      case "BAD_REQUEST":
        toast.error(message, {
          description: "Please check your input and try again.",
        });
        break;
      case "SERVER_ERROR":
        toast.error(message, {
          description:
            "Our servers encountered an error. Please try again later.",
        });
        break;
      case "NETWORK_ERROR":
        toast.error(message, {
          description: "Please check your internet connection.",
        });
        break;
      default:
        toast.error(message);
    }
  }

  // Log error for debugging (in development)
  if (process.env.NODE_ENV === "development") {
    console.error("API Error:", errorInfo);
  }

  return errorInfo;
}

/**
 * Check if error is a permission error (403)
 */
export function isPermissionError(error: unknown): boolean {
  return getErrorType(error) === "FORBIDDEN";
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  return getErrorType(error) === "NETWORK_ERROR";
}
