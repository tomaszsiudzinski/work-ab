import { describe, expect, it } from "vitest";
import { formatBookingRange, formatBookingTime, formatOfficeBookingTerm, toOfficeDate } from "@rezerwo/date-utils";
describe("booking date utilities", () => {
  it("formats a booking time and range", () => {
    expect(formatBookingTime("2026-01-15T13:00:00.000Z")).toMatch(/13:00|14:00/);
    expect(formatBookingRange("2026-01-15T13:00:00.000Z", "2026-01-15T14:30:00.000Z")).toMatch(/13:00|14:00/);
  });
  it("converts a timestamp to the office calendar date", () => { expect(toOfficeDate("2026-01-15T23:30:00.000Z", "Europe/Warsaw")).toBe("2026-01-16"); });
  it("formats time in the given time zone", () => {
    expect(formatBookingTime("2026-01-15T13:00:00Z", "Europe/Warsaw")).toBe("14:00");
    expect(formatBookingRange("2026-01-15T13:00:00Z", "2026-01-15T14:30:00Z", "Europe/Lisbon")).toBe("13:00–14:30");
  });
  it.each([
    ["Warsaw in winter", "2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw", "18 gru, 10:00–11:00"],
    ["Lisbon in winter", "2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon", "18 gru, 10:00–11:00"],
    ["Warsaw in summer", "2026-07-01T08:00:00Z", "2026-07-01T09:00:00Z", "Europe/Warsaw", "1 lip, 10:00–11:00"],
    ["Lisbon in summer", "2026-07-01T09:00:00Z", "2026-07-01T10:00:00Z", "Europe/Lisbon", "1 lip, 10:00–11:00"],
    ["the office day, not the UTC day", "2026-12-18T23:30:00Z", "2026-12-19T00:30:00Z", "Europe/Warsaw", "19 gru, 00:30–01:30"],
  ])("formats a booking term for %s", (_name, startsAt, endsAt, timeZone, expected) => {
    expect(formatOfficeBookingTerm(startsAt, endsAt, timeZone)).toBe(expected);
  });
});
