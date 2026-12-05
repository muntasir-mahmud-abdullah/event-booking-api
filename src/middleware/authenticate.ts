import type { NextFunction, Request, Response } from "express";
import extractToken from "../utils/extractToken";
import AppError from "../utils/appError";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { isValidRole } from "../modules/auth/auth.interface";

const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    throw new AppError(401, "invalid token");
  }
  const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;
   if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.id !== "number" ||
    !isValidRole(decoded.role)
  ) {
    throw new AppError(401, "Invalid token payload");
  }

  req.user = {
    id: decoded.id,
    role: decoded.role,
  };
  next();
};

export default authenticate;
