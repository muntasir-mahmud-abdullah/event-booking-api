import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import type { IBooking } from "./booking.interface";
import AppError from "../../utils/appError";

const create = async (
  client: PoolClient,
  payload: IBooking,
  attendeeId: number,
) => {
  const result = await client.query(
    `
        INSERT INTO bookings (
    event_id,
    attendee_id,
    tickets_booked,
    total_price,
    status
    )
    VALUES ($1, $2, $3, $4,$5)
    RETURNING *
    `,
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

const findAll = async (attendeeId: string) => {
  const result = await pool.query(
    `SELECT 
    b.id,
          json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location',e.location
      ) AS event,

    b.tickets_booked,
    b.total_price,
    b.status,
    b.created_at
        FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [attendeeId],
  );
  return result.rows;
};

const findById = async (id: number) => {
  const result = await pool.query(`
    SELECT * FROM bookings WHERE id = $1
    `,[id]);
    return result.rows[0];
};

const findByIdForUpdate = async (client:PoolClient,id: number) => {
  const result = await client.query(`
    SELECT * FROM bookings WHERE id = $1 FOR UPDATE
    `,[id]);
    return result.rows[0];
};

const update = async (client:PoolClient,id: number) => {
    const result = await client.query(
    `
    UPDATE bookings
    SET
      status = 'cancelled',
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,[id]);
    if(!result.rows[0] ) {
      throw new AppError(409,"status update failed")
    }
    return result.rows[0];
};

const deleteById = async (id: string) => {};

const hasConfirmedBookings = async (eventId: number) => {
  const result = await pool.query(
    `
    SELECT EXISTS (
      SELECT 1
      FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    ) AS has_confirmed
    `,
    [eventId],
  );

  return result.rows[0].has_confirmed;
};

const deleteByEventId = async (eventId: number) => {
  const result = await pool.query(
    `
    DELETE FROM bookings
    WHERE event_id = $1
    RETURNING id
    `,
    [eventId],
  );

  return result.rows;
};

export const bookingRepository = {
  create,
  findAll,
  findById,
  findByIdForUpdate,
  update,
  deleteById,
  hasConfirmedBookings,
  deleteByEventId,
};
