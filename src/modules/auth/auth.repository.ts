import { pool } from "../../config/db";
import type { IUser } from "./auth.interface";
const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
};
const create = async (payload: IUser) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, COALESCE($4,'attendee'))
     RETURNING *`,
    [payload.name, payload.email, payload.password, payload.role],
  );
  delete result.rows[0].password;
  return result.rows[0];
};

export const authRepository = {
  create,
  findUserByEmail,
};
