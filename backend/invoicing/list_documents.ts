import { api } from "encore.dev/api";
import { Query } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Document, DocumentType } from "./types";

export interface ListDocumentsRequest {
  type?: Query<DocumentType>;
  customerId?: Query<number>;
  limit?: Query<number>;
}

export interface ListDocumentsResponse {
  documents: Document[];
}

// Retrieves documents with optional filtering by type and customer.
export const listDocuments = api<ListDocumentsRequest, ListDocumentsResponse>(
  { expose: true, method: "GET", path: "/documents" },
  async (req) => {
    let whereClause = "WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (req.type) {
      whereClause += ` AND d.type = $${paramIndex}`;
      params.push(req.type);
      paramIndex++;
    }

    if (req.customerId) {
      whereClause += ` AND d.customer_id = $${paramIndex}`;
      params.push(req.customerId);
      paramIndex++;
    }

    const limit = req.limit || 50;
    whereClause += ` ORDER BY d.created_at DESC LIMIT $${paramIndex}`;
    params.push(limit);

    const query = `
      SELECT 
        d.id, d.document_number, d.type, d.status, d.customer_id, d.issue_date, d.due_date,
        d.currency_id, d.exchange_rate, d.subtotal, d.tax_rate, d.tax_amount, d.total, d.notes, 
        d.created_at, d.updated_at,
        c.name as customer_name, c.email as customer_email,
        cur.code as currency_code, cur.symbol as currency_symbol
      FROM documents d
      JOIN customers c ON d.customer_id = c.id
      LEFT JOIN currencies cur ON d.currency_id = cur.id
      ${whereClause}
    `;

    const docRows = await invoicingDB.rawQueryAll(query, ...params);

    const documents: Document[] = [];
    for (const docRow of docRows) {
      // Get items for this document
      const itemRows = await invoicingDB.queryAll`
        SELECT id, product_id, product_name, description, quantity, unit_price, line_total
        FROM document_items
        WHERE document_id = ${docRow.id}
        ORDER BY id
      `;

      documents.push({
        id: docRow.id,
        documentNumber: docRow.document_number,
        type: docRow.type,
        status: docRow.status,
        customerId: docRow.customer_id,
        customer: {
          id: docRow.customer_id,
          name: docRow.customer_name,
          email: docRow.customer_email,
          customerType: 'individual',
          creditLimit: 0,
          openingBalance: 0,
          createdAt: new Date(),
        },
        issueDate: docRow.issue_date,
        dueDate: docRow.due_date,
        currencyId: docRow.currency_id,
        currency: docRow.currency_code ? {
          id: docRow.currency_id,
          code: docRow.currency_code,
          name: '',
          symbol: docRow.currency_symbol,
          isDefault: false,
          createdAt: new Date(),
        } : undefined,
        exchangeRate: docRow.exchange_rate || 1,
        subtotal: docRow.subtotal,
        discountType: 'none',
        discountValue: 0,
        discountAmount: 0,
        taxRate: docRow.tax_rate,
        taxAmount: docRow.tax_amount,
        shippingCharges: 0,
        adjustment: 0,
        total: docRow.total,
        notes: docRow.notes,
        items: itemRows.map((item) => ({
          id: item.id,
          productId: item.product_id,
          productName: item.product_name,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unit_price,
          lineTotal: item.line_total,
          taxAmount: 0,
          discountType: 'none',
          discountValue: 0,
          discountAmount: 0,
        })),
        createdAt: docRow.created_at,
        updatedAt: docRow.updated_at,
      });
    }

    return { documents };
  }
);
