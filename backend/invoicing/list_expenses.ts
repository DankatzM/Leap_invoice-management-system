import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import { Query } from "encore.dev/api";
import type { Expense } from "./types";

export interface ListExpensesRequest {
  category?: Query<string>;
  limit?: Query<number>;
}

export interface ListExpensesResponse {
  expenses: Expense[];
}

// Retrieves expenses with optional filtering by category.
export const listExpenses = api<ListExpensesRequest, ListExpensesResponse>(
  { expose: true, method: "GET", path: "/expenses" },
  async (req) => {
    let whereClause = "WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (req.category) {
      whereClause += ` AND category = $${paramIndex}`;
      params.push(req.category);
      paramIndex++;
    }

    const limit = req.limit || 50;
    whereClause += ` ORDER BY expense_date DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const query = `
      SELECT id, expense_number, vendor_name, expense_date, category, amount, tax_amount,
             total_amount, payment_method, reference_number, description, receipt_url, created_at
      FROM expenses
      ${whereClause}
    `;

    const rows = await invoicingDB.rawQueryAll(query, ...params);

    const expenses: Expense[] = rows.map((row) => ({
      id: row.id,
      expenseNumber: row.expense_number,
      vendorName: row.vendor_name,
      expenseDate: row.expense_date,
      category: row.category,
      amount: row.amount,
      taxAmount: row.tax_amount,
      totalAmount: row.total_amount,
      paymentMethod: row.payment_method,
      referenceNumber: row.reference_number,
      description: row.description,
      receiptUrl: row.receipt_url,
      createdAt: row.created_at,
    }));

    return { expenses };
  }
);
