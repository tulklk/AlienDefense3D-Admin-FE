import vietnamese from "./vi.json";

export const localeCookie = "alien_locale";
export const locales = ["en", "vi"] as const;
export type Locale = (typeof locales)[number];
export type Translate = (message: string, values?: Record<string, string | number>) => string;
const messages: Readonly<Record<string, string>> = vietnamese;

export function getLocale(value?: string): Locale {
  return value === "vi" ? "vi" : "en";
}

export function translate(locale: Locale, message: string, values?: Parameters<Translate>[1]) {
  const localized =
    locale === "vi" && Object.hasOwn(messages, message) ? messages[message] : message;
  if (!values) return localized;
  return localized.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : placeholder,
  );
}

export function formatUtc(value?: string | null, locale: Locale = "en") {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.valueOf())) return translate(locale, "Not available");
  return (
    new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(date) + " UTC"
  );
}

export function formatNumber(value: number, locale: Locale = "en") {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(value);
}
