import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Expense } from "./types";

export interface CreateExpenseRequest {
  vendorName: string;
  expenseDate: Date;
  category?: string;
  amount: number;
  taxAmount?: number;
  paymentMethod?: string;
  referenceNumber?: string;
  description?: string;
  receiptUrl?: string;
}

export interface CreateExpenseResponse {
  expense: Expense;
}

// Creates a new expense record.
export const createExpense = api<CreateExpenseRequest, CreateExpenseResponse>(
  { expose: true, method: "POST", path: "/expenses" },
  async (req) => {
    const taxAmount = req.taxAmount || 0;
    const totalAmount = req.amount + taxAmount;

    // Generate expense number
    const year = new Date().getFullYear();
    const countResult = await invoicingDB.queryRow`
      SELECT COUNT(*) as count FROM expenses 
      WHERE EXTRACT(YEAR FROM created_at) = ${year}
    `;
    const count = (countResult?.count || 0) + 1;
    const expenseNumber = `EXP${year}-${String(count).padStart(4, '0')}`;

    const row = await invoicingDB.queryRow`
      INSERT INTO expenses (
        expense_number, vendor_name, expense_date, category, amount, tax_amount, total_amount,
        payment_method, reference_number, description, receipt_url
      )
      VALUES (
        ${expenseNumber}, ${req.vendorName}, ${req.expenseDate}, ${req.category || null},
        ${req.amount}, ${taxAmount}, ${totalAmount}, ${req.paymentMethod || null},
        ${req.referenceNumber || null}, ${req.description || null}, ${req.receiptUrl || null}
      )
      RETURNING id, expense_number, vendor_name, expense_date, category, amount, tax_amount,
                total_amount, payment_method, reference_number, description, receipt_url, created_at
    `;

    return {
      expense: {
        id: row!.id,
        expenseNumber: row!.expense_number,
        vendorName: row!.vendor_name,
        expenseDate: row!.expense_date,
        category: row!.category,
        amount: row!.amount,
        taxAmount: row!.tax_amount,
        totalAmount: row!.total_amount,
        paymentMethod: row!.payment_method,
        referenceNumber: row!.reference_number,
        description: row!.description,
        receiptUrl: row!.receipt_url,
        createdAt: row!.created_at,
      },
    };
  }
);
