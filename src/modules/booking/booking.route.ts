import type { Router } from "express";
import express from "express";
import { bookingController } from "./booking.controller";
import authenticate from "../../middleware/authenticate";

export const bookingRouter: Router = express.Router();

bookingRouter.post("/",authenticate,bookingController.createBooking);
bookingRouter.get("/",authenticate, bookingController.getBookings);
bookingRouter.get("/:id", bookingController.getBookingById);
bookingRouter.patch("/:id", bookingController.updateBooking);
bookingRouter.delete("/:id", bookingController.deleteBooking);
