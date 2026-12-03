import type { Request, Response } from "express";

const createBooking = async (req: Request, res: Response) => {};

const getBookings = async (req: Request, res: Response) => {};

const getBookingById = async (req: Request, res: Response) => {};

const updateBooking = async (req: Request, res: Response) => {};

const deleteBooking = async (req: Request, res: Response) => {};

export const bookingController = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
};
