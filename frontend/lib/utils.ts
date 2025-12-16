import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CURRENCY = "NPR";

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: CURRENCY,
  }).format(amount);

// Re-export from error-handler for backward compatibility
export { getErrorMessage } from "./error-handler";

// Play notification sound
let audioInstance: HTMLAudioElement | null = null;

export function playNotification() {
  if (typeof window === "undefined") return;
  if (!audioInstance) {
    audioInstance = new Audio("/noti.mp3");
    audioInstance.preload = "auto";
  }

  audioInstance.play().catch(() => {
    // Ignore autoplay errors (browser restrictions)
  });
}
