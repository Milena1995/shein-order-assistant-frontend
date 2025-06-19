import sqlite3 from "sqlite3";
import { open } from "sqlite";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, "..", "data", "orders.db");

export async function initializeDatabase() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      total_usd REAL NOT NULL,
      total_mur REAL NOT NULL,
      exchange_rate REAL NOT NULL,
      product_count INTEGER NOT NULL,
      email_success INTEGER NOT NULL,
      email_message_id TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_timestamp ON orders(timestamp);
    CREATE INDEX IF NOT EXISTS idx_email ON orders(email);
  `);

  return db;
}

export const dbOperations = {
  async addOrder(db, orderData) {
    try {
      const { id, timestamp, clients, emailResults } = orderData;

      await db.run("BEGIN TRANSACTION");

      for (let i = 0; i < clients.length; i++) {
        const client = clients[i];
        const emailResult = emailResults[i];

        await db.run(
          `INSERT INTO orders (
            id, timestamp, name, email,
            total_usd, total_mur, exchange_rate, product_count,
            email_success, email_message_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            timestamp,
            client.name,
            client.email,
            client.total_usd,
            client.total_mur,
            client.exchange_rate,
            client.productCount,
            emailResult.success ? 1 : 0,
            emailResult.messageId || null,
          ]
        );
      }

      await db.run("COMMIT");
      return true;
    } catch (error) {
      await db.run("ROLLBACK");
      throw error;
    }
  },

  async getOrders(db, limit = 100) {
    return db.all(
      `
      SELECT * FROM orders
      ORDER BY timestamp DESC
      LIMIT ?
    `,
      [limit]
    );
  },

  async getOrderById(db, id) {
    return db.all("SELECT * FROM orders WHERE id = ?", [id]);
  },

  async deleteOrder(db, id) {
    return db.run("DELETE FROM orders WHERE id = ?", [id]);
  },

  async searchOrders(db, query) {
    return db.all(
      `
      SELECT * FROM orders
      WHERE
        name LIKE ? OR
        email LIKE ?
      ORDER BY timestamp DESC
      LIMIT 50
    `,
      [`%${query}%`, `%${query}%`]
    );
  },
};
