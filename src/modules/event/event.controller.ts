import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";
import AppError from "../../utils/appError";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEvent(req.body, req.user!.id);
  return sendResponse(res, {
    statusCode: 201,
    success: true,
    data: result,
    message: "Event created successfully",
  });
};

const getEvents = async (req: Request, res: Response) => {
const searchQuery = req.query.search;
if(searchQuery !== undefined && typeof searchQuery !== "string"){
  throw new AppError(400,"Invalid search query")
}
const search = searchQuery?.trim() || undefined;


  const events = await eventService.getEvents(search);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    data: events,
    message: "Events retrieved successfully",
  });
};

const getEventById = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);

  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }
  const event = await eventService.getEventById(eventId);
  return sendResponse(res, {
    statusCode: 200,
    success: true,
    data: event,
    message: "Event retrieved successfully",
  });
};

const updateEvent = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);
  const organizerId = req.user!.id;

  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const result = await eventService.updateEvent(req.body, organizerId, eventId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    data: result,
    message: "Event updated successfully",
  });
};

const deleteEvent = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);
  const organizerId = req.user!.id;
  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }
  await eventService.deleteEvent(eventId,organizerId);
  return sendResponse(res,{
        statusCode:200,
        success:true,
        data:null,
        message:"Event deleted successfully"
      })
}

export const eventController = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
