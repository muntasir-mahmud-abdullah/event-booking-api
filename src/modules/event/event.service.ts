import AppError from "../../utils/appError";
import { bookingRepository } from "../booking/booking.repository";
import type {
  EventCreateInput,
  EventInsertInput,
  EventUpdateInput,
  IEvent,
} from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (
  payload: EventCreateInput,
  organizerId: number,
): Promise<IEvent> => {
  const eventData: EventInsertInput = {
    ...payload,
    organizer_id: organizerId,
    available_seats: payload.total_seats,
  };
  return await eventRepository.create(eventData);
};

const getEvents = (search: string | undefined) => {
  return eventRepository.findAll(search);
};

const getEventById = async (id: number) => {
  const result = await eventRepository.findById(id);
  if (!result) {
    throw new AppError(404, "event not found");
  }
  return result;
};

const updateEvent = async (
  payload: EventUpdateInput,
  organizerId: number,
  eventId: number,
) => {
  if (Object.keys(payload).length === 0) {
    throw new AppError(400, "At least one field is required for update");
  }
  const event: IEvent = await getEventById(eventId);
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "forbidden access");
  }
  const bookedSeats = event.total_seats - event.available_seats;
  const totalSeats = payload.total_seats ?? event.total_seats;
  if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
    throw new AppError(400, "Total seats must be a positive integer");
  }
  if (bookedSeats > totalSeats) {
    throw new AppError(
      400,
      "Total seats can't be less than ticket already booked!",
    );
  }
  const newAvailableSeats = totalSeats - bookedSeats;
  const result = await eventRepository.update(
    eventId,
    payload,
    newAvailableSeats,
  );
  if (!result) {
    throw new AppError(404, "event not found");
  }
  return result;
};

const deleteEvent = async (eventId: number, organizerId: number) => {
  const event: IEvent = await getEventById(eventId);
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "forbidden access");
  }

  // 3. Check confirmed bookings
  const hasConfirmed = await bookingRepository.hasConfirmedBookings(eventId);

  if (hasConfirmed) {
    throw new AppError(400, "Cannot delete an event with confirmed bookings");
  }

  // 4. Delete booking history
  await bookingRepository.deleteByEventId(eventId);
  const result = await eventRepository.deleteById(eventId);

  if (!result) {
    throw new AppError(404, "Event not found");
  }
  return result;
};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
