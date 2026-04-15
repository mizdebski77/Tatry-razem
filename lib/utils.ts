import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(date).toLocaleDateString("pl-PL", options ?? {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })
}

export function getSpotsLeft(max: number, taken: number): number {
  return Math.max(0, max - taken)
}

export function pluralizeSpots(n: number): string {
  if (n === 1) return "1 miejsce"
  if (n >= 2 && n <= 4) return `${n} miejsca`
  return `${n} miejsc`
}

