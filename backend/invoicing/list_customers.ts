import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Customer } from "./types";

export interface ListCustomersResponse {
  customers: Customer[];
}

// Retrieves all customers, ordered by name.
export const listCustomers = api<void, ListCustomersResponse>(
  { expose: true, method: "GET", path: "/customers" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT id, name, email, phone, address, city, postal_code, country, created_at
      FROM customers
      ORDER BY name
    `;

    const customers: Customer[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      address: row.address,
      city: row.city,
      postalCode: row.postal_code,
      country: row.country,
      createdAt: row.created_at,
    }));

    return { customers };
  }
);
