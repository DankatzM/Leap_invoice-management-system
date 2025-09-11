import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { PaymentMethod, Payment } from "./types";

export interface CreatePaymentRequest {
  documentId: number;
  paymentDate: Date;
  amount: number;
  currencyId?: number;
  exchangeRate?: number;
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
      // Get document details
      const document = await invoicingDB.queryRow`
        SELECT id, currency_id, exchange_rate, total
        FROM documents
        WHERE id = ${req.documentId}
      `;

      if (!document) {
        throw APIError.notFound("Document not found");
      }

      let paymentCurrencyId = req.currencyId || document.currency_id;
      let paymentExchangeRate = req.exchangeRate || document.exchange_rate;

      // If payment currency is different from document currency, get exchange rate
      if (req.currencyId && req.currencyId !== document.currency_id) {
        if (!req.exchangeRate) {
          // Try to get exchange rate
          try {
            const rateRow = await invoicingDB.queryRow`
              SELECT rate
              FROM exchange_rates
              WHERE from_currency_id = ${req.currencyId} 
                AND to_currency_id = ${document.currency_id}
                AND effective_date <= ${req.paymentDate}
              ORDER BY effective_date DESC
              LIMIT 1
            `;

            if (rateRow) {
              paymentExchangeRate = rateRow.rate;
            } else {
              // Try reverse rate
              const reverseRateRow = await invoicingDB.queryRow`
                SELECT rate
                FROM exchange_rates
                WHERE from_currency_id = ${document.currency_id} 
                  AND to_currency_id = ${req.currencyId}
                  AND effective_date <= ${req.paymentDate}
                ORDER BY effective_date DESC
                LIMIT 1
              `;

              if (reverseRateRow) {
                paymentExchangeRate = 1 / reverseRateRow.rate;
              } else {
                throw APIError.invalidArgument("Exchange rate not found for payment currency conversion");
              }
            }
          } catch (error) {
            throw APIError.invalidArgument("Could not determine exchange rate for payment currency");
          }
        }
      }

      const row = await invoicingDB.queryRow`
        INSERT INTO payments (
          document_id, payment_date, amount, currency_id, exchange_rate, 
          payment_method, reference_number, notes
        )
        VALUES (
          ${req.documentId}, ${req.paymentDate}, ${req.amount}, ${paymentCurrencyId}, 
          ${paymentExchangeRate}, ${req.paymentMethod}, 
          ${req.referenceNumber || null}, ${req.notes || null}
        )
        RETURNING id, document_id, payment_date, amount, currency_id, exchange_rate, 
                  payment_method, reference_number, notes, created_at
      `;

      // Calculate total paid in document currency
      const totalPaidResult = await invoicingDB.queryRow`
        SELECT 
          SUM(CASE 
            WHEN p.currency_id = d.currency_id THEN p.amount 
            ELSE p.amount * p.exchange_rate 
          END) as total_paid,
          d.total as document_total
        FROM payments p
        JOIN documents d ON p.document_id = d.id
        WHERE p.document_id = ${req.documentId}
        GROUP BY d.total
      `;

      // Update document status based on payment
      if (totalPaidResult && totalPaidResult.total_paid >= totalPaidResult.document_total) {
        await invoicingDB.exec`
          UPDATE documents 
          SET status = 'paid', updated_at = CURRENT_TIMESTAMP
          WHERE id = ${req.documentId}
        `;
      } else if (totalPaidResult && totalPaidResult.total_paid > 0) {
        await invoicingDB.exec`
          UPDATE documents 
          SET status = 'partially_paid', updated_at = CURRENT_TIMESTAMP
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
          currencyId: row!.currency_id,
          exchangeRate: row!.exchange_rate,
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
