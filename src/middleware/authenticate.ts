import type { NextFunction, Request, Response } from "express";
import extractToken from "../utils/extractToken";
import AppError from "../utils/appError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { isValidRole } from "../modules/auth/auth.interface";

const authenticate = (req: Request, res: Response, next: NextFunction) => {
  //? Client sends token through Authorization header.
  const token = extractToken(req.headers.authorization);
  //? Missing token → 401 Unauthorized .
  if (!token) {
    throw new AppError(401, "invalid token");
  }
  let decoded: string | JwtPayload;
  //? Verify signature and expiration using jwt.verify() .
  try {
  decoded = jwt.verify(token, config.jwt_secret);
} catch {
  throw new AppError(401, "Invalid or expired token");
}
 //? Validate decoded payload: Valid positive numeric ID.Supported user role.
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.id !== "number" || !Number.isSafeInteger(decoded.id) ||
decoded.id <= 0 ||
    !isValidRole(decoded.role)
  ) {
    throw new AppError(401, "Invalid token payload");
  }
  //? Attach verified identity to req.user .
  req.user = {
    id: decoded.id,
    role: decoded.role,
  };
  //? Call next() .
  next();
};

export default authenticate;
