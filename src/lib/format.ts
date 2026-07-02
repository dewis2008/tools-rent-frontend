import {
  APP_CURRENCY,
  APP_LOCALE,
  APP_TIME_ZONE,
} from "@/i18n/config";

const currencyFormatter = new Intl.NumberFormat(APP_LOCALE, {
  currency: APP_CURRENCY,
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  style: "currency",
});

const dateFormatter = new Intl.DateTimeFormat(APP_LOCALE, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: APP_TIME_ZONE,
});

const numberFormatter = new Intl.NumberFormat(APP_LOCALE);

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDateTime(
  value: Date | number | string | null | undefined,
): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
