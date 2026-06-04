import { Response } from "express";
import { StatusCodes } from "http-status-codes";

export const successResponse = (
  res: Response,
  data: any,
  message = "Success",
  status = StatusCodes.OK
) => {
  res.status(status).json({ success: true, message, data });
};

export const errorResponse = (
  res: Response,
  message: string,
  status = StatusCodes.BAD_REQUEST
) => {
  res.status(status).json({ success: false, message });
};
