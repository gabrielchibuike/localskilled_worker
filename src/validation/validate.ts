import { Request, Response, NextFunction } from "express";
import { ObjectSchema } from "joi";
import { errorResponse } from "../utils/response";

export const validate = (schema: ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body);
    if (error) {
      const message =
        error.details?.[0]?.message ?? error.message ?? "Validation error";
      return errorResponse(res, message, 400);
    }
    next();
  };
};
