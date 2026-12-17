import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getBookings, getRooms, type Booking, type Room } from "@rezerwo/api-client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AdminPage from "../components/AdminPage";

vi.mock("@rezerwo/api-client", () => ({ getRooms: vi.fn(), getBookings: vi.fn() }));

const wisla: Room = { id: "1", name: "Wisła", office: "Warszawa", capacity: 12, equipment: ["projektor"], hourlyRateMinor: 12000, weeklyBookingCount: 0 };
const odra: Room = { ...wisla, id: "2", name: "Odra" };
const tejo: Room = { ...wisla, id: "7", name: "Tejo", office: "Lizbona" };

function booking(startsAt: string, endsAt: string, overrides: Partial<Booking> = {}): Booking {
  return { id: `${overrides.roomId ?? "1"}-${startsAt}`, roomId: "1", roomName: "Wisła", office: "Warszawa", startsAt, endsAt, title: "Spotkanie", attendees: 2, status: "confirmed", ...overrides };
}

async function openPanel(bookings: Booking[], rooms: Room[] = [wisla, odra, tejo]) {
  vi.mocked(getRooms).mockResolvedValue(rooms);
  vi.mocked(getBookings).mockResolvedValue(bookings);
  render(<AdminPage />);
  await screen.findByRole("row", { name: new RegExp(`^${rooms[0].name}`) });
}

function roomsTable() { return screen.getAllByRole("table")[0]; }
function roomCells(name: string) {
  return within(within(roomsTable()).getByRole("row", { name: new RegExp(`^${name}`) })).getAllByRole("cell").map((cell) => cell.textContent);
}
function nextBookingOf(name: string) { return roomCells(name)[4]; }

describe("next booking column", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-17T09:30:00Z") }); });
  afterEach(() => { vi.useRealTimers(); });

  it("is the last column and keeps the other ones", async () => {
    await openPanel([]);
    expect(within(roomsTable()).getAllByRole("columnheader").map((header) => header.textContent)).toEqual(["Sala", "Pojemność", "Stawka", "Wyposażenie", "Najbliższa rezerwacja"]);
    expect(roomCells("Wisła")).toEqual(["Wisła", "12 os.", "120 zł/h", "projektor", "brak"]);
  });

  it("shows the earliest upcoming booking of each room", async () => {
    await openPanel([
      booking("2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("2026-12-20T09:00:00Z", "2026-12-20T10:00:00Z"),
      booking("2026-12-18T07:00:00Z", "2026-12-18T08:00:00Z", { roomId: "2", roomName: "Odra" }),
    ]);
    expect(nextBookingOf("Wisła")).toBe("18 gru, 10:00–11:00");
    expect(nextBookingOf("Odra")).toBe("18 gru, 08:00–09:00");
  });

  it("shows an ongoing booking and skips a finished one", async () => {
    await openPanel([
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z"),
      booking("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z"),
      booking("2026-12-17T07:00:00Z", "2026-12-17T08:00:00Z"),
    ]);
    expect(nextBookingOf("Wisła")).toBe("17 gru, 10:00–11:00");
  });

  it("treats a booking ending right now as finished", async () => {
    await openPanel([booking("2026-12-17T08:30:00Z", "2026-12-17T09:30:00Z")]);
    expect(nextBookingOf("Wisła")).toBe("brak");
  });

  it("skips cancelled bookings", async () => {
    await openPanel([
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { status: "cancelled" }),
      booking("2026-12-19T11:00:00Z", "2026-12-19T12:00:00Z"),
      booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { roomId: "2", roomName: "Odra", status: "cancelled" }),
    ]);
    expect(nextBookingOf("Wisła")).toBe("19 gru, 12:00–13:00");
    expect(nextBookingOf("Odra")).toBe("brak");
  });

  it("uses the time zone of the room's office", async () => {
    await openPanel([booking("2027-07-01T09:00:00Z", "2027-07-01T10:00:00Z", { roomId: "7", roomName: "Tejo", office: "Lizbona" })]);
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    expect(nextBookingOf("Tejo")).toBe("1 lip, 10:00–11:00");
  });

  it("finds bookings of a room the client has no office details for", async () => {
    await openPanel([booking("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", { roomId: "42", roomName: "42", office: "" })], [{ ...wisla, id: "42", name: "Nowa" }]);
    expect(nextBookingOf("Nowa")).toBe("18 gru, 10:00–11:00");
  });

  it("keeps the value from the moment the panel was opened", async () => {
    await openPanel([booking("2026-12-17T09:00:00Z", "2026-12-17T10:00:00Z")]);
    vi.setSystemTime(new Date("2026-12-17T12:00:00Z"));
    fireEvent.click(screen.getByRole("button", { name: "Lizbona" }));
    fireEvent.click(screen.getByRole("button", { name: "Warszawa" }));
    expect(nextBookingOf("Wisła")).toBe("17 gru, 10:00–11:00");
  });
});
