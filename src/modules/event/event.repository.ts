import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { EventInsertInput, IEvent } from "./event.interface";
import type { PoolClient } from "pg";
const create = async (payload: EventInsertInput) => {
  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      location,
      date,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *`,
    [
      payload.title, // $1
      payload.description, // $2
      payload.category, // $3
      payload.location, // $4
      payload.date, // $5
      payload.total_seats, // $6
      payload.available_seats, // $7
      payload.price, // $8
      payload.organizer_id, // $9
    ],
  );
  return result.rows[0];
};
const findAll = async (search: string | undefined) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE (
  $1::text IS NULL
  OR title ILIKE '%' || $1 || '%'
  OR description ILIKE '%' || $1 || '%'
)
  ORDER BY created_at DESC
    `,
    [search ?? null],
  );
  return result.rows;
};

const findById = async (id: number) => {
  const result = await pool.query(
    `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,

      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,

      e.created_at,
      e.updated_at

    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

const update = async (
  id: number,
  payload: Partial<IEvent>,
  availableSeats: number,
) => {
  const result = await pool.query(
    `
    UPDATE events
    SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      price = COALESCE($7, price),
      available_seats = $8,
      updated_at = NOW()
    WHERE id = $9
    RETURNING *
    `,
    [
      payload.title,
      payload.description,
      payload.category,
      payload.date,
      payload.location,
      payload.total_seats,
      payload.price,
      availableSeats,
      id,
    ],
  );

  return result.rows[0];
};

const deleteById = async (id: number) => {
  const result = await pool.query(
    `
    DELETE FROM events WHERE id = $1 RETURNING id`,
    [id],
  );
  return result.rows[0];
};

const findByIdForUpdate = async (client: PoolClient, id: number) => {
  const result = await client.query(
    `
    SELECT *
    FROM events
    WHERE id = $1
    FOR UPDATE
    `,
    [id],
  );

  return result.rows[0];
};
const decreaseAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number,
) => {
  const result = await client.query(
    `
    UPDATE events
    SET
      available_seats = available_seats - $1,
      updated_at = NOW()
    WHERE id = $2
      AND available_seats >= $1
    RETURNING *
    `,
    [ticketsBooked, eventId],
  );

  return result.rows[0];
};
const increaseAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number,
) => {
  const result = await client.query(
    `
    UPDATE events
    SET
      available_seats = available_seats + $1,
      updated_at = NOW()
    WHERE id = $2
  AND available_seats + $1 <= total_seats
    RETURNING *
    `,
    [ticketsBooked, eventId],
  );

  return result.rows[0];
};
export const eventRepository = {
  create,
  findAll,
  findById,
  update,
  deleteById,
  findByIdForUpdate,
  decreaseAvailableSeats,
  increaseAvailableSeats,
};
