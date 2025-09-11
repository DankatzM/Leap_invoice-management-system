import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import { Query } from "encore.dev/api";
import type { Payment } from "./types";

export interface ListPaymentsRequest {
  documentId?: Query<number>;
  limit?: Query<number>;
}

export interface ListPaymentsResponse {
  payments: (Payment & { 
    documentNumber?: string; 
    customerName?: string;
    currency?: { code: string; symbol: string };
  })[];
}

// Retrieves payments with optional filtering by document.
export const listPayments = api<ListPaymentsRequest, ListPaymentsResponse>(
  { expose: true, method: "GET", path: "/payments" },
  async (req) => {
    let whereClause = "WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (req.documentId) {
      whereClause += ` AND p.document_id = $${paramIndex}`;
      params.push(req.documentId);
      paramIndex++;
    }

    const limit = req.limit || 50;
    whereClause += ` ORDER BY p.created_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const query = `
      SELECT p.id, p.document_id, p.payment_date, p.amount, p.currency_id, p.exchange_rate,
             p.payment_method, p.reference_number, p.notes, p.created_at,
             d.document_number, c.name as customer_name,
             cur.code as currency_code, cur.symbol as currency_symbol
      FROM payments p
      JOIN documents d ON p.document_id = d.id
      JOIN customers c ON d.customer_id = c.id
      LEFT JOIN currencies cur ON p.currency_id = cur.id
      ${whereClause}
    `;

    const rows = await invoicingDB.rawQueryAll(query, ...params);

    const payments = rows.map((row) => ({
      id: row.id,
      documentId: row.document_id,
      paymentDate: row.payment_date,
      amount: row.amount,
      currencyId: row.currency_id,
      exchangeRate: row.exchange_rate,
      paymentMethod: row.payment_method,
      referenceNumber: row.reference_number,
      notes: row.notes,
      createdAt: row.created_at,
      documentNumber: row.document_number,
      customerName: row.customer_name,
      currency: row.currency_code ? {
        code: row.currency_code,
        symbol: row.currency_symbol,
      } : undefined,
    }));

    return { payments };
  }
);
