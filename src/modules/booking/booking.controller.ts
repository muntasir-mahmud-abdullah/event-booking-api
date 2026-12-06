import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingService.createBooking(req.body, req.user!.id);
  sendResponse(res,{
    statusCode:201,
    success:true,
    message:"Tickets booked successfully",
    data:result,

  })
};

const getBookings = async (req: Request, res: Response) => {
  const result = await bookingService.getBookings(req.user!.id);
  sendResponse(res,{
    statusCode:200,
    success:true,
    message:"Bookings retrieved successfully",
    data:result
  })
};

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
