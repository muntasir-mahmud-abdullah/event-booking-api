import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingService.createBooking(req.body, req.user!.id);
  sendResponse(res,{
    statusCode:201,
    success:true,
    message:"event successfully booked",
    data:result,

  })
};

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
