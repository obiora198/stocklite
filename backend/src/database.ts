
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDirectory = path.join(process.cwd(), "data");

fs.mkdirSync(dataDirectory, { recursive: true });

const db = new Database(path.join(dataDirectory, "stocklite.db"));

// Improve reliability and enforce foreign keys.
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT NOT NULL COLLATE NOCASE UNIQUE,
    category TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0 CHECK(quantity >= 0),
    price REAL NOT NULL DEFAULT 0 CHECK(price >= 0),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Insert demo products only when the database is empty.
const productCount = db
    .prepare("SELECT COUNT(*) AS count FROM products")
    .get() as { count: number };

if (productCount.count === 0) {
    const insertProduct = db.prepare(`
    INSERT INTO products (name, sku, category, quantity, price)
    VALUES (?, ?, ?, ?, ?)
  `);

    const seedProducts = [
        ["Wireless Mouse", "PRD-001", "Electronics", 45, 8500],
        ["Mechanical Keyboard", "PRD-002", "Electronics", 8, 32000],
        ["Office Chair", "PRD-003", "Furniture", 0, 85000],
        ["USB-C Hub", "PRD-004", "Accessories", 32, 12500],
        ["Laptop Stand", "PRD-005", "Accessories", 5, 18000],
        ["Monitor 24 inch", "PRD-006", "Electronics", 18, 145000],
        ["Desk Lamp", "PRD-007", "Furniture", 3, 22000],
    ];

    const seedTransaction = db.transaction(() => {
        for (const product of seedProducts) {
            insertProduct.run(...product);
        }
    });

    seedTransaction();
}

export default db;
