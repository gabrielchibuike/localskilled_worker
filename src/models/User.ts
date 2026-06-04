import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../config/database";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  created_at?: string;
}

export class UserModel {
  static async findByEmail(email: string): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    return (rows[0] as User) || null;
  }

  static async findById(id: number): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE id = ?",
      [id]
    );
    return (rows[0] as User) || null;
  }

  static async create(user: Omit<User, "id" | "created_at">): Promise<User> {
    const { name, email, password } = user;
    const [result]: any = await pool.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, password]
    );
    return { id: result.insertId, name, email, password };
  }
}
