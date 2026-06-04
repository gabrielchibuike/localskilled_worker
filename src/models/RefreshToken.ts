import pool from "../config/database";

export class RefreshTokenModel {
  static async save(userId: number, token: string, expiresAt: Date) {
    await pool.execute(
      "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)",
      [userId, token, expiresAt]
    );
  }

  static async findByToken(token: string) {
    const [rows]: any = await pool.execute(
      "SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > NOW()",
      [token]
    );
    return rows[0] || null;
  }

  static async deleteByToken(token: string) {
    await pool.execute("DELETE FROM refresh_tokens WHERE token = ?", [token]);
  }

  static async deleteAllByUserId(userId: number) {
    await pool.execute("DELETE FROM refresh_tokens WHERE user_id = ?", [
      userId,
    ]);
  }
}
