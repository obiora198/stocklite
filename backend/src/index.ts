
import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import { z } from "zod";
import db from "./database";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
}));

app.use(express.json({ limit: "100kb" }));

const productSchema = z.object({
    name: z.string().trim().min(1).max(120),
    sku: z.string().trim().min(1).max(50),
    category: z.string().trim().min(1).max(60),
    quantity: z.number().int().min(0),
    price: z.number().min(0).finite(),
});

type ProductInput = z.infer<typeof productSchema>;

type Product = ProductInput & {
    id: number;
    created_at: string;
    updated_at: string;
};

const selectProducts = db.prepare(`
  SELECT id, name, sku, category, quantity, price, created_at, updated_at
  FROM products
`);

function getProduct(id: number): Product | undefined {
    return db.prepare(`
    SELECT id, name, sku, category, quantity, price, created_at, updated_at
    FROM products WHERE id = ?
  `).get(id) as Product | undefined;
}

// Health check
app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok",
        message: "StockLite API is running",
    });
});

// Get all products with optional search and status filtering
app.get("/api/products", (req, res) => {
    const search = typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const status = typeof req.query.status === "string"
        ? req.query.status
        : "all";

    if (!["all", "in-stock", "low-stock", "out-of-stock"].includes(status)) {
        return res.status(400).json({ message: "Invalid stock status" });
    }

    let query = `
    SELECT id, name, sku, category, quantity, price, created_at, updated_at
    FROM products
    WHERE (name LIKE ? OR sku LIKE ?)
  `;

    const searchTerm = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
    const params: (string | number)[] = [searchTerm, searchTerm];

    if (status === "in-stock") {
        query += " AND quantity > 10";
    } else if (status === "low-stock") {
        query += " AND quantity BETWEEN 1 AND 10";
    } else if (status === "out-of-stock") {
        query += " AND quantity = 0";
    }

    query += " ORDER BY created_at DESC, id DESC";

    const products = db.prepare(query).all(...params);

    res.json({ products });
});

// Get one product
app.get("/api/products/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = getProduct(id);

    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.json({ product });
});

// Create product
app.post("/api/products", (req, res, next) => {
    const result = productSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: "Invalid product information",
            errors: result.error.flatten().fieldErrors,
        });
    }

    try {
        const product = result.data;

        const insert = db.prepare(`
      INSERT INTO products (name, sku, category, quantity, price)
      VALUES (@name, @sku, @category, @quantity, @price)
    `);

        const info = insert.run(product);

        const createdProduct = getProduct(Number(info.lastInsertRowid));

        return res.status(201).json({
            message: "Product created successfully",
            product: createdProduct,
        });
    } catch (error) {
        next(error);
    }
});

// Update product
app.put("/api/products/:id", (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = productSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            message: "Invalid product information",
            errors: result.error.flatten().fieldErrors,
        });
    }

    if (!getProduct(id)) {
        return res.status(404).json({ message: "Product not found" });
    }

    try {
        const product = result.data;

        db.prepare(`
      UPDATE products
      SET name = @name,
          sku = @sku,
          category = @category,
          quantity = @quantity,
          price = @price,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = @id
    `).run({ ...product, id });

        return res.json({
            message: "Product updated successfully",
            product: getProduct(id),
        });
    } catch (error) {
        next(error);
    }
});

// Delete product
app.delete("/api/products/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = db.prepare(
        "DELETE FROM products WHERE id = ?"
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
});

// Handle duplicate SKU and unexpected errors.
app.use((
    error: Error & { code?: string },
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return res.status(409).json({
            message: "A product with this SKU already exists",
        });
    }

    console.error("API error:", error);

    res.status(500).json({
        message: "An unexpected server error occurred",
    });
});

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`StockLite API running at http://localhost:${PORT}`);
});

function shutdown() {
    server.close(() => {
        db.close();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
