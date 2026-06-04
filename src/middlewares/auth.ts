import { Request, Response, NextFunction } from "express";
import { TokenService } from "../services/tokenService";
import { errorResponse } from "../utils/response";

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return errorResponse(res, "No token provided", 401);
  }

  const token = authHeader.split(" ")[1];
  const payload = TokenService.verifyAccessToken(token as string);
  if (!payload) {
    return errorResponse(res, "Invalid or expired token", 401);
  }

  (req as any).user = payload;
  next();
};
