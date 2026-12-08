import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import { eventRepository } from "../event/event.repository";
import type { IBooking } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBooking = async (
  payload: Pick<IBooking, "event_id" | "tickets_booked">,
  attendeeId: number,
) => {
  if (!Number.isInteger(payload.event_id) || payload.event_id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (
    !Number.isInteger(payload.tickets_booked) ||
    payload.tickets_booked <= 0
  ) {
    throw new AppError(400, "Validation Error", [
      {
        field: "tickets_booked",
        message: "Must be a Positive integer",
      },
    ]);
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const event = await eventRepository.findByIdForUpdate(
      client,
      payload.event_id,
    );
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "Forbidden access");
    }
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot book or modify an event that has already passed",
      );
    }
    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient seats: Sold out");
    }
    const total_price = event.price * payload.tickets_booked;
    const updatedEvent = await eventRepository.decreaseAvailableSeats(
      client,
      event.id,
      payload.tickets_booked,
    );
    if (!updatedEvent) {
      throw new AppError(400, "Insufficient seats: Sold out");
    }
    const bookingData: IBooking = {
      event_id: payload.event_id,
      tickets_booked: payload.tickets_booked,
      total_price,
      status: "confirmed",
    };

    const booking = await bookingRepository.create(
      client,
      bookingData,
      attendeeId,
    );
    await client.query("COMMIT");
    return booking;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getBookings = async (attendeeId: string) => {
  const result = await bookingRepository.findAll(attendeeId);
  return result;
};

const updateBooking = async (id: number, attendeeId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const booking = await bookingRepository.findByIdForUpdate(client, id);
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "Forbidden access");
    }
    if (booking.status !== "confirmed") {
      throw new AppError(409, "Booking is already cancelled");
    }
    const event = await eventRepository.findByIdForUpdate(
      client,
      booking.event_id,
    );
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.date.getTime() <= Date.now()) {
      throw new AppError(400, "Cannot modify an event that has already passed");
    }
    const result = await bookingRepository.update(client, id);
    const updatedEvent = await eventRepository.increaseAvailableSeats(
      client,
      booking.event_id,
      booking.tickets_booked,
    );

    if (!updatedEvent) {
      throw new AppError(409, "Unable to restore event seats");
    }
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getBookings,
  updateBooking,
};
