import { pool } from "../../config/db";
import type { IBooking } from "./booking.interface";

const create = async (payload: IBooking, attendeeId: number) => {
  const result = await pool.query(
    `
        INSERT INTO bookings (
    event_id,
    attendee_id,
    tickets_booked,
    total_price,
    status
    )
    VALUES ($1, $2, $3, $4,$5)
    RETURNING *`,
    [
      payload.event_id, // $1
      attendeeId, //$2
      payload.tickets_booked, // $3
      payload.total_price, // $4
      payload.status, // $5
    ],
  );
  return result.rows[0];
};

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
