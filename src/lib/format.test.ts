import { describe, expect, it } from "vitest";

import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

describe("regional formatters", () => {
  it("formats EUR values with Lithuanian separators", () => {
    const result = formatCurrency(1234.5);

    expect(result).toContain("1");
    expect(result).toContain("234,50");
    expect(result).toContain("€");
  });

  it("formats timestamps in Europe/Vilnius", () => {
    expect(formatDateTime("2026-07-02T09:30:00Z")).toContain("12:30");
  });

  it("returns null for missing or invalid timestamps", () => {
    expect(formatDateTime(null)).toBeNull();
    expect(formatDateTime("not-a-date")).toBeNull();
  });

  it("formats operational counts with lt-LT grouping", () => {
    expect(formatNumber(1234)).toMatch(/1\D234/);
  });
});
