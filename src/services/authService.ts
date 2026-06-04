import argon2 from "argon2";
import { UserModel } from "../models/User";
import { RefreshTokenModel } from "../models/RefreshToken";
import { TokenService } from "./tokenService";
import { addDays } from "date-fns";

export class AuthService {
  static async register(name: string, email: string, password: string) {
    // Hash password with argon2
    const hashed = await argon2.hash(password);

    const user = await UserModel.create({ name, email, password: hashed });
    return user;
  }

  static async login(email: string, password: string) {
    const user = await UserModel.findByEmail(email);
    if (!user || !(await argon2.verify(user.password, password))) {
      throw new Error("Invalid credentials");
    }

    const accessToken = TokenService.generateAccessToken(user.id);
    const refreshToken = TokenService.generateRefreshToken(user.id);

    const expiresAt = addDays(new Date(), 7);
    await RefreshTokenModel.save(user.id, refreshToken, expiresAt);

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, name: user.name, email: user.email },
    };
  }

  static async refresh(refreshToken: string) {
    const tokenRecord = await RefreshTokenModel.findByToken(refreshToken);
    if (!tokenRecord) throw new Error("Invalid refresh token");

    const payload = TokenService.verifyRefreshToken(refreshToken);
    if (!payload) throw new Error("Invalid token");
  }
  static async logout(refreshToken: string) {
    await RefreshTokenModel.deleteByToken(refreshToken);
  }
}
