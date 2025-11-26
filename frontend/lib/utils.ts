import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const CURRENCY = "NPR";

export const formatCurrency = (amount: number) => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: CURRENCY,
}).format(amount);


export const getErrorMessage = (
  error: unknown,
  defaultMessage: string = 'An unknown error occurred'
): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error && typeof error === 'object') {
    // Pydantic validation errors (FastAPI/Django Ninja)
    if ('detail' in error) {
      const detail = error.detail;

      // Array of validation errors
      if (Array.isArray(detail)) {
        return detail
          .map((err: any) =>
            err.loc ? `${err.loc.join('.')}: ${err.msg}` : String(err)
          )
          .join('; ');
      }

      // String detail
      if (typeof detail === 'string') {
        return detail;
      }

      // Object detail
      return JSON.stringify(detail);
    }

    // Standard Error.message
    if ('message' in error) {
      return String(error.message);
    }
  }

  return defaultMessage;
};


