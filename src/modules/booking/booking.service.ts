import AppError from "../../utils/appError";
import { eventController } from "../event/event.controller";
import type { IEvent } from "../event/event.interface";
import { eventRepository } from "../event/event.repository";
import type { IBooking } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const createBooking = async (payload: IBooking, attendeeId: number) => {
  if (
    !Number.isInteger(payload.tickets_booked) ||
    payload.tickets_booked <= 0
  ) {
    throw new AppError(400, "Ticket quantity must be a positive integer");
  }
  const event: IEvent = await eventRepository.findById(payload.event_id);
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
  // event.available_seats -= payload.tickets_booked;
  const bookingData: IBooking = {
    event_id: payload.event_id,
    tickets_booked: payload.tickets_booked,
    total_price,
    status: "confirmed",
  };
  const result = await bookingRepository.create(bookingData, attendeeId);
  return result;
};

const getBookings = async () => {};

const getBookingById = async (id: string) => {};

const updateBooking = async (id: string, payload: IBooking) => {};

const deleteBooking = async (id: string) => {};

export const bookingService = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
};
