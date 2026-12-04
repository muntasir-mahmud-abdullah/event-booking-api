import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";
import { Result } from "pg";

const createUser = async (req: Request, res: Response) => {
  const result =  await authService.createUser(req.body);
  return sendResponse(res,{
    statusCode:201,
    success:true,
    data:result,
    message: "User registered successfully"
  });
};

const loginUser = async(req:Request, res: Response) => {
  const {token,user} = await authService.loginUser(req.body);
  const {password,...withoutPassUser} = user;
    return sendResponse(res,{
    statusCode:200,
    success:true,
    data:{token,user:withoutPassUser},
    message: "Login successful"
  });
}

export const authController = {
  createUser,loginUser
};
