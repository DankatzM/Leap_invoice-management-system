import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Product } from "./types";

export interface ListProductsResponse {
  products: Product[];
}

// Retrieves all products, ordered by name.
export const listProducts = api<void, ListProductsResponse>(
  { expose: true, method: "GET", path: "/products" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT id, name, description, price, unit, created_at
      FROM products
      ORDER BY name
    `;

    const products: Product[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      price: row.price,
      unit: row.unit,
      createdAt: row.created_at,
    }));

    return { products };
  }
);
