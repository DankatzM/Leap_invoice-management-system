import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Currency } from "./types";

export interface ListCurrenciesResponse {
  currencies: Currency[];
}

// Retrieves all currencies, ordered by name.
export const listCurrencies = api<void, ListCurrenciesResponse>(
  { expose: true, method: "GET", path: "/currencies" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT id, code, name, symbol, is_default, created_at
      FROM currencies
      ORDER BY name
    `;

    const currencies: Currency[] = rows.map((row) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      symbol: row.symbol,
      isDefault: row.is_default,
      createdAt: row.created_at,
    }));

    return { currencies };
  }
);
