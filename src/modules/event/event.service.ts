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
  payload: Partial<IEvent>,
  organizerId: number,
  eventId: number,
) => {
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
  return result;
};

const deleteEvent = async (eventId: number, organizerId: number) => {
  const event: IEvent = await getEventById(eventId);
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "forbidden access");
  }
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
