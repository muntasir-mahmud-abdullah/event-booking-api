import AppError from "../../utils/appError";
import type { IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (payload: IEvent,organizerId:number) => {
  const eventData = {...payload,organizer_id: organizerId, available_seats: payload.total_seats}
  const event = await eventRepository.create(eventData);
  return event;
};

const getEvents = async () => {
  const result = await eventRepository.findAll();
  return result.rows;
};

const getEventById = async (id: number) => {
    const result = await eventRepository.findById(id);
      if(!result){
    throw new AppError(404,'event not found')
  }
  return result;
};

const updateEvent = async (id: string, payload: IEvent) => {};

const deleteEvent = async (id: string) => {};

export const eventService = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
