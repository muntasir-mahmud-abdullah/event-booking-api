import type { IEvent } from "./event.interface";

const createEvent = async (payload: IEvent) => {};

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
