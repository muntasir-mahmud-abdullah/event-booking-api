import type { Request, Response } from "express";

const createEvent = async (req: Request, res: Response) => {};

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
