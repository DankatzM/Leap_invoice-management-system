import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { PaymentTerms } from "./types";

export interface ListPaymentTermsResponse {
  paymentTerms: PaymentTerms[];
}

// Retrieves all payment terms, ordered by name.
export const listPaymentTerms = api<void, ListPaymentTermsResponse>(
  { expose: true, method: "GET", path: "/payment-terms" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT id, name, days, is_default, created_at
      FROM payment_terms
      ORDER BY name
    `;

    const paymentTerms: PaymentTerms[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      days: row.days,
      isDefault: row.is_default,
      createdAt: row.created_at,
    }));

    return { paymentTerms };
  }
);
