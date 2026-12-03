
import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/appError";

const createUser = async (payload: IUser) => {
  try {
    // 1. Check whether email already exists
    const existingUser = await authRepository.findUserByEmail(
      payload.email
    );

    if (existingUser) {
      throw new AppError(409, "Email already exists");
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(
      payload.password,
      10
    );

    // 3. Create user
    const user = await authRepository.create({
      ...payload,
      password: hashedPassword,
    });

    return user;

  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23514"
    ) {
      throw new AppError(400, "Invalid user role");
    }

    throw error;
  }
};

export const authService = {
  createUser,
};
