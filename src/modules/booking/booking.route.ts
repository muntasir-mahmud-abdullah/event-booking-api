import type { Router } from "express";
import express from "express";
import { bookingController } from "./booking.controller";

export const bookingRouter: Router = express.Router();

bookingRouter.post("/", bookingController.createBooking);
bookingRouter.get("/", bookingController.getBookings);
bookingRouter.get("/:id", bookingController.getBookingById);
bookingRouter.patch("/:id", bookingController.updateBooking);
bookingRouter.delete("/:id", bookingController.deleteBooking);
