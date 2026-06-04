import * as jwt from "jsonwebtoken";
import { env } from "../config/env";

export class TokenService {
  static generateAccessToken(userId: number): string {
    return jwt.sign(
      { userId },
      env.JWT_SECRET as jwt.Secret,
      { expiresIn: env.JWT_EXPIRES_IN as string } as jwt.SignOptions
    );
  }

  static generateRefreshToken(userId: number): string {
    return jwt.sign(
      { userId },
      env.JWT_REFRESH_SECRET as jwt.Secret,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN as string } as jwt.SignOptions
    );
  }

  static verifyAccessToken(token: string): { userId: number } | null {
    try {
      return jwt.verify(token, env.JWT_SECRET as jwt.Secret) as {
        userId: number;
      };
    } catch {
      return null;
    }
  }

  static verifyRefreshToken(token: string): { userId: number } | null {
    try {
      return jwt.verify(token, env.JWT_REFRESH_SECRET as jwt.Secret) as {
        userId: number;
      };
    } catch {
      return null;
    }
  }
}
