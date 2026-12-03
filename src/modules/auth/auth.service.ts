
import bcrypt from "bcryptjs";
import { isValidRole, type IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/appError";

const createUser = async (payload: IUser) => {
      // 1. Validate role
      const role = payload.role ?? "attendee";
  if (!isValidRole(role)) {
    throw new AppError(400, "Invalid user role");
  }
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

  } ;

export const authService = {
  createUser,
};
