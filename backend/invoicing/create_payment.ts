import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { PaymentMethod, Payment } from "./types";

export interface CreatePaymentRequest {
  documentId: number;
  paymentDate: Date;
  amount: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
}

export interface CreatePaymentResponse {
  payment: Payment;
}

// Creates a new payment record for a document.
export const createPayment = api<CreatePaymentRequest, CreatePaymentResponse>(
  { expose: true, method: "POST", path: "/payments" },
  async (req) => {
    await invoicingDB.exec`BEGIN`;

    try {
      const row = await invoicingDB.queryRow`
        INSERT INTO payments (document_id, payment_date, amount, payment_method, reference_number, notes)
        VALUES (${req.documentId}, ${req.paymentDate}, ${req.amount}, ${req.paymentMethod}, 
                ${req.referenceNumber || null}, ${req.notes || null})
        RETURNING id, document_id, payment_date, amount, payment_method, reference_number, notes, created_at
      `;

      // Check if document is fully paid and update status
      const totalPaid = await invoicingDB.queryRow`
        SELECT SUM(amount) as total_paid, d.total as document_total
        FROM payments p
        JOIN documents d ON p.document_id = d.id
        WHERE p.document_id = ${req.documentId}
        GROUP BY d.total
      `;

      if (totalPaid && totalPaid.total_paid >= totalPaid.document_total) {
        await invoicingDB.exec`
          UPDATE documents 
          SET status = 'paid', updated_at = CURRENT_TIMESTAMP
          WHERE id = ${req.documentId}
        `;
      }

      await invoicingDB.exec`COMMIT`;

      return {
        payment: {
          id: row!.id,
          documentId: row!.document_id,
          paymentDate: row!.payment_date,
          amount: row!.amount,
          paymentMethod: row!.payment_method,
          referenceNumber: row!.reference_number,
          notes: row!.notes,
          createdAt: row!.created_at,
        },
      };
    } catch (error) {
      await invoicingDB.exec`ROLLBACK`;
      throw error;
    }
  }
);
