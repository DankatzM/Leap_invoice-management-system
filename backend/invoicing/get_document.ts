import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { Document } from "./types";

export interface GetDocumentRequest {
  id: number;
}

export interface GetDocumentResponse {
  document: Document;
}

// Retrieves a specific document by ID with all details.
export const getDocument = api<GetDocumentRequest, GetDocumentResponse>(
  { expose: true, method: "GET", path: "/documents/:id" },
  async (req) => {
    const docRow = await invoicingDB.queryRow`
      SELECT 
        d.id, d.document_number, d.type, d.status, d.customer_id, d.issue_date, d.due_date,
        d.payment_terms_id, d.currency_id, d.exchange_rate, d.subtotal, d.discount_type,
        d.discount_value, d.discount_amount, d.tax_rate, d.tax_amount, d.shipping_charges,
        d.adjustment, d.total, d.notes, d.terms_conditions, d.place_of_supply,
        d.reference_number, d.po_number, d.shipping_address, d.billing_address,
        d.created_at, d.updated_at,
        c.name as customer_name, c.email as customer_email, c.phone as customer_phone,
        c.address as customer_address, c.city as customer_city, 
        c.postal_code as customer_postal_code, c.country as customer_country,
        c.customer_type, c.tax_number as customer_tax_number, c.gst_number as customer_gst_number,
        c.payment_terms_id as customer_payment_terms_id, c.currency_id as customer_currency_id,
        c.credit_limit, c.opening_balance, c.billing_address as customer_billing_address,
        c.shipping_address as customer_shipping_address,
        cur.code as currency_code, cur.name as currency_name, cur.symbol as currency_symbol
      FROM documents d
      JOIN customers c ON d.customer_id = c.id
      LEFT JOIN currencies cur ON d.currency_id = cur.id
      WHERE d.id = ${req.id}
    `;

    if (!docRow) {
      throw APIError.notFound("Document not found");
    }

    const itemRows = await invoicingDB.queryAll`
      SELECT id, product_id, product_name, description, quantity, unit_price, line_total,
             tax_rate_id, tax_amount, discount_type, discount_value, discount_amount, hsn_code
      FROM document_items
      WHERE document_id = ${req.id}
      ORDER BY id
    `;

    const document: Document = {
      id: docRow.id,
      documentNumber: docRow.document_number,
      type: docRow.type,
      status: docRow.status,
      customerId: docRow.customer_id,
      customer: {
        id: docRow.customer_id,
        name: docRow.customer_name,
        email: docRow.customer_email,
        phone: docRow.customer_phone,
        address: docRow.customer_address,
        city: docRow.customer_city,
        postalCode: docRow.customer_postal_code,
        country: docRow.customer_country,
        customerType: docRow.customer_type,
        taxNumber: docRow.customer_tax_number,
        gstNumber: docRow.customer_gst_number,
        paymentTermsId: docRow.customer_payment_terms_id,
        currencyId: docRow.customer_currency_id,
        creditLimit: docRow.credit_limit,
        openingBalance: docRow.opening_balance,
        billingAddress: docRow.customer_billing_address,
        shippingAddress: docRow.customer_shipping_address,
        createdAt: new Date(),
      },
      issueDate: docRow.issue_date,
      dueDate: docRow.due_date,
      paymentTermsId: docRow.payment_terms_id,
      currencyId: docRow.currency_id,
      currency: docRow.currency_code ? {
        id: docRow.currency_id,
        code: docRow.currency_code,
        name: docRow.currency_name,
        symbol: docRow.currency_symbol,
        isDefault: false,
        createdAt: new Date(),
      } : undefined,
      exchangeRate: docRow.exchange_rate,
      subtotal: docRow.subtotal,
      discountType: docRow.discount_type || 'none',
      discountValue: docRow.discount_value || 0,
      discountAmount: docRow.discount_amount || 0,
      taxRate: docRow.tax_rate,
      taxAmount: docRow.tax_amount,
      shippingCharges: docRow.shipping_charges || 0,
      adjustment: docRow.adjustment || 0,
      total: docRow.total,
      notes: docRow.notes,
      termsConditions: docRow.terms_conditions,
      placeOfSupply: docRow.place_of_supply,
      referenceNumber: docRow.reference_number,
      poNumber: docRow.po_number,
      shippingAddress: docRow.shipping_address,
      billingAddress: docRow.billing_address,
      items: itemRows.map((item) => ({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        lineTotal: item.line_total,
        taxRateId: item.tax_rate_id,
        taxAmount: item.tax_amount,
        discountType: item.discount_type || 'none',
        discountValue: item.discount_value || 0,
        discountAmount: item.discount_amount || 0,
        hsnCode: item.hsn_code,
      })),
      createdAt: docRow.created_at,
      updatedAt: docRow.updated_at,
    };

    return { document };
  }
);
