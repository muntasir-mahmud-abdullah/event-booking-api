import AppError from "../../utils/appError";
import type { IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (payload: IEvent, organizerId: number) => {
  const eventData = {
    ...payload,
    organizer_id: organizerId,
    available_seats: payload.total_seats,
  };
  const event: Partial<IEvent> = await eventRepository.create(eventData);
  return event;
};

const getEvents = async () => {
  const result = await eventRepository.findAll();
  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await eventRepository.findById(id);
  if (!result) {
    throw new AppError(404, "event not found");
  }
  return result;
};

const updateEvent = async (
  payload: IEvent,
  organizerId: number,
  eventId: number,
) => {
  const event: IEvent = await getEventById(eventId);
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "forbidden access");
  }
  // 3. Calculate already-booked seats
  const bookedSeats = event.total_seats - event.available_seats;

  // 4. Determine the new total capacity
  const newTotalSeats = payload.total_seats ?? event.total_seats;

  // 5. Validate new capacity
  if (!Number.isSafeInteger(newTotalSeats) || newTotalSeats <= 0) {
    throw new AppError(400, "Total seats must be a positive integer");
  }

  // 6. Prevent capacity reduction below booked seats
  if (newTotalSeats < bookedSeats) {
    throw new AppError(
      409,
      "Total seats cannot be less than already-booked seats",
    );
  }

  // 7. Recalculate available seats
  const newAvailableSeats = newTotalSeats - bookedSeats;
  const result = await eventRepository.update(
    eventId,
    payload,
    newAvailableSeats,
  );
  return result;
};

const deleteEvent = async (id: string) => {};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
