import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEvent(req.body,req.user!.id);
  return sendResponse(res,{
    statusCode:201,
    success:true,
    data:result,
    message: "Event created successfully"
  });
};

const getEvents = async (req: Request, res: Response) => {};

const getEventById = async (req: Request, res: Response) => {};

const updateEvent = async (req: Request, res: Response) => {};

const deleteEvent = async (req: Request, res: Response) => {};

export const eventController = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
