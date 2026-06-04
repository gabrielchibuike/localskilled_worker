import { Request, Response } from "express";
import { AuthService } from "../services/authService";
import { successResponse, errorResponse } from "../utils/response";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const user = await AuthService.register(name, email, password);
    const { password: _, ...safeUser } = user;
    successResponse(res, safeUser, "User registered", 201);
  } catch (err: any) {
    errorResponse(res, err.message);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const tokens = await AuthService.login(email, password);
    successResponse(res, tokens, "Login successful");
  } catch (err: any) {
    errorResponse(res, err.message);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) throw new Error("Refresh token required");
    const tokens = await AuthService.refresh(refreshToken);
    successResponse(res, tokens, "Token refreshed");
  } catch (err: any) {
    errorResponse(res, err.message);
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await AuthService.logout(refreshToken);
    successResponse(res, null, "Logged out");
  } catch (err: any) {
    errorResponse(res, err.message);
  }
};
