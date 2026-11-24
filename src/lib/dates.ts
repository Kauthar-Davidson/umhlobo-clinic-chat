// Calendar-day helpers. All dates are plain YYYY-MM-DD strings in South African time.
const SA_TIMEZONE = "Africa/Johannesburg";

export function todayInSouthAfrica(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: SA_TIMEZONE }).format(now);
}

function toUtcDay(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Whole calendar days from `fromIso` to `toIso` (negative when `toIso` is in the past). */
export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toUtcDay(toIso) - toUtcDay(fromIso)) / 86_400_000);
}

export function addDays(isoDate: string, days: number): string {
  return new Date(toUtcDay(isoDate) + days * 86_400_000).toISOString().slice(0, 10);
}

export function formatLongDate(isoDate: string, language: "en" | "xh"): string {
  const date = new Date(toUtcDay(isoDate));
  return new Intl.DateTimeFormat(language === "xh" ? "xh-ZA" : "en-ZA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
