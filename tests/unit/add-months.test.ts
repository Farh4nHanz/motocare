import { describe, expect, it } from "vitest";
import { addMonths } from "@/domain/calculations/add-months";

describe("addMonths", () => {
  it.each([
    ["2027-01-31", 1, "2027-02-28"],
    ["2028-01-31", 1, "2028-02-29"],
    ["2027-04-30", 1, "2027-05-30"],
    ["2026-12-15", 2, "2027-02-15"],
  ])("%s + %i bulan = %s", (date, months, expected) => {
    expect(addMonths(date, months)).toBe(expected);
  });
});
