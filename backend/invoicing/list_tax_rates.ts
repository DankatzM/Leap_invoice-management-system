import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { TaxRate } from "./types";

export interface ListTaxRatesResponse {
  taxRates: TaxRate[];
}

// Retrieves all tax rates, ordered by rate.
export const listTaxRates = api<void, ListTaxRatesResponse>(
  { expose: true, method: "GET", path: "/tax-rates" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT id, name, rate, is_default, created_at
      FROM tax_rates
      ORDER BY rate
    `;

    const taxRates: TaxRate[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      rate: row.rate,
      isDefault: row.is_default,
      createdAt: row.created_at,
    }));

    return { taxRates };
  }
);
