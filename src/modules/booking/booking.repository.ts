import type { IBooking } from "./booking.interface";

const create = async (payload: IBooking) => {};

const findAll = async () => {};

const findById = async (id: string) => {};

const update = async (id: string, payload: IBooking) => {};

const deleteById = async (id: string) => {};

export const bookingRepository = {
  create,
  findAll,
  findById,
  update,
  deleteById,
};
