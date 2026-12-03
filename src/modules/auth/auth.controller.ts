import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

const createUser = async (req: Request, res: Response) => {
  const result =  await authService.createUser(req.body);
  return sendResponse(res,{
    statusCode:201,
    success:true,
    data:result,
    message: "user sign up successful"
  });
};

export const authController = {
  createUser,
};
