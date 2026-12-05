import { pool } from "../../config/db";
import AppError from "../../utils/appError";
import type { IEvent } from "./event.interface";

const create = async (payload: IEvent) => {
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
    if(result.rowCount === 0)  {
      throw new AppError(400,"event creation failed")
    }
    return result.rows[0];
  };
const findAll = async () => {};

const findById = async (id: string) => {};

const update = async (id: string, payload: IEvent) => {};

const deleteById = async (id: string) => {};

export const eventRepository = {
  create,
  findAll,
  findById,
  update,
  deleteById,
};
