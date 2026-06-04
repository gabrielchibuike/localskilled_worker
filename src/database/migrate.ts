// -- This script:

// -- reads all migration files

// -- creates a migrations table if missing

// -- checks which migrations are already applied

// -- runs only NEW migrations

// -- saves results

import fs from "fs";
import path from "path";
import mysql, { RowDataPacket } from "mysql2/promise";
import { env } from "../config/env";

export async function runMigrations() {
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    user: env.DB_USER,
    password: env.DB_PASS,
    port: env.DB_PORT || 3306,
    database: env.DB_NAME,
  });

  await connection.execute(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(191) UNIQUE,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

  const migrationDir = path.join(__dirname, "migrations");

  const files = fs
    .readdirSync(migrationDir)
    .filter((file) => file.endsWith(".sql"));

  files.sort();

  for (const file of files) {
    const migrationName = file;
    const [rows] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM migrations WHERE name = ?`,
      [migrationName]
    );

    if (rows.length > 0) {
      console.log(`Skipping already applied migration: ${migrationName}`);
      continue;
    }

    console.log(`Applying  migration: ${migrationName}`);

    const fullPath = path.join(migrationDir, file);

    const sql = fs.readFileSync(fullPath, "utf8");

    const statements = sql
      .split(/;\s*$/m)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const stmt of statements) {
      if (stmt.length > 0) {
        await connection.execute(stmt);
      }
    }

    // 5. Mark as completed
    await connection.execute(`INSERT INTO migrations (name) VALUES (?)`, [
      migrationName,
    ]);

    console.log(`✅ DONE: ${migrationName}`);

    console.log("\n🎉 All migrations applied.");
  }
  await connection.end();
}
runMigrations().catch((err) => {
  console.error("Migration Error:", err);
  process.exit(1);
});
