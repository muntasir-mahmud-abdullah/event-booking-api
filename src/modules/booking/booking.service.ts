import type { IBooking } from "./booking.interface";

const createBooking = async (payload: IBooking) => {};

const getBookings = async () => {};

const getBookingById = async (id: string) => {};

const updateBooking = async (id: string, payload: IBooking) => {};

const deleteBooking = async (id: string) => {};

export const bookingService = {
  createBooking,
  getBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
};
