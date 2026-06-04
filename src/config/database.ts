import mysql from "mysql2/promise";
import { env } from "./env";

export const pool = mysql.createPool({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  port: env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// async function createUsersTable() {
//   const createTableSQL = `
//     CREATE TABLE IF NOT EXISTS users (
//         id BIGINT PRIMARY KEY AUTO_INCREMENT,
//         email VARCHAR(255) UNIQUE NOT NULL,
//         phone VARCHAR(20) UNIQUE,
//         password_hash VARCHAR(255) NOT NULL,
//         role ENUM('customer', 'worker', 'admin') NOT NULL DEFAULT 'customer',
//         is_active BOOLEAN DEFAULT TRUE,
//         is_verified BOOLEAN DEFAULT FALSE,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//         INDEX idx_role (role),
//         UNIQUE INDEX idx_email (email(191))
//     ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
//   `;

//   try {
//     await pool.query(createTableSQL);
//     console.log("Users table created successfully!");
//   } catch (err) {
//     if (err instanceof Error) {
//       console.error("Error creating users table:", err.message);
//     } else {
//       console.error("Error creating users table:", err);
//     }
//   }
// }

// createUsersTable();

export default pool;
