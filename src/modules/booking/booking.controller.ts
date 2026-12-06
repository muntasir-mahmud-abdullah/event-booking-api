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


const updateBooking = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const attendeeId = req.user!.id;
  const result = await bookingService.updateBooking(id,attendeeId);
  sendResponse(res,{
    statusCode:200,
    success:true,
    message:"Booking cancelled successfully",
    data:result
  })
}

export const bookingController = {
  createBooking,
  getBookings,
  updateBooking
};
