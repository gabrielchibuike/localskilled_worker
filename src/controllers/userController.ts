import { Request, Response } from "express";
import { UserService } from "../services/userService";
import { successResponse, errorResponse } from "../utils/response";

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const profile = await UserService.getProfile(userId);
    successResponse(res, profile);
  } catch (err: any) {
    errorResponse(res, err.message);
  }
};
