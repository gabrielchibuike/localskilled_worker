import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/response";
import { StatusCodes } from "http-status-codes";

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);
  errorResponse(
    res,
    err.message || "Server Error",
    StatusCodes.INTERNAL_SERVER_ERROR
  );
};
