import type { Booking } from "@rezerwo/api-client";

/** The earliest confirmed booking of the room that has not ended yet; an ongoing one counts. */
export function findNextBooking(bookings: Booking[], roomId: string, now: Date): Booking | undefined {
  return bookings
    .filter((booking) => booking.roomId === roomId && booking.status === "confirmed" && Date.parse(booking.endsAt) > now.getTime())
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
}
