import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function statusClass(status: string) {
  if (status === "active" || status === "done") return "bg-green-50 text-success ring-green-200";
  if (status === "pending" || status === "draft" || status === "onboarding") return "bg-amber-50 text-amber-700 ring-amber-200";
  if (status === "paused") return "bg-red-50 text-danger ring-red-200";
  return "bg-blue-50 text-primary ring-blue-200";
}
