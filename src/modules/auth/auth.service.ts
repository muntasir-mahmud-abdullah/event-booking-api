import bcrypt from "bcryptjs";
import { isValidRole, type IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/appError";
import jwt from "jsonwebtoken";
import config, { signOptions } from "../../config/env";

const createUser = async (payload: IUser) => {
  if (!payload.name || !payload.email || !payload.password) {
    throw new AppError(400, "Invalid Input");
  }
  //? 1. Validate role
  const role = payload.role ?? "attendee";
  if (!isValidRole(role)) {
    throw new AppError(400, "Invalid user role");
  }
  //? 1. Check whether email already exists
  const existingUser = await authRepository.findUserByEmail(payload.email);
  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  //? 2. Hash password
  const hashedPassword = await bcrypt.hash(payload.password, 10);

  //? 3. Create user
  const user = await authRepository.create({
    ...payload,
    password: hashedPassword,
  });

  return user;
};

const loginUser = async (payload: Pick<IUser, "email" | "password">) => {
  //? User submits email and password.
  if (!payload.email || !payload.password) {
    throw new AppError(401, "invalid email or password");
  }

  //? Retrieve user from PostgreSQL
  const user: IUser = await authRepository.findUserByEmail(payload.email);
  if (!user) {
    throw new AppError(401, "invalid email or password");
  }

  //? Compare password using bcrypt.
  const vaildPassword = await bcrypt.compare(payload.password, user.password);
  if (!vaildPassword) {
    throw new AppError(401, "invalid email or password");
  }

  //! If valid, generate JWT using jsonwebtoken .
  const jwtPayload = { id: user.id, role: user.role };
  const generatedToken = jwt.sign(jwtPayload, config.jwt_secret, signOptions);
  return { token: generatedToken, user };
};

export const authService = {
  createUser,
  loginUser,
};
