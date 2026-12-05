import type { IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (payload: IEvent,organizerId:number) => {
  const eventData = {...payload,organizer_id: organizerId, available_seats: payload.total_seats}
  const event = await eventRepository.create(eventData);
  return event;
};

const getEvents = async () => {};

const getEventById = async (id: string) => {};

const updateEvent = async (id: string, payload: IEvent) => {};

const deleteEvent = async (id: string) => {};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
