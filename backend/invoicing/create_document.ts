import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { DocumentType, DocumentItem, DiscountType } from "./types";

export interface CreateDocumentRequest {
  type: DocumentType;
  customerId: number;
  issueDate: Date;
  dueDate?: Date;
  paymentTermsId?: number;
  currencyId: number;
  exchangeRate?: number;
  discountType?: DiscountType;
  discountValue?: number;
  taxRate?: number;
  shippingCharges?: number;
  adjustment?: number;
  notes?: string;
  termsConditions?: string;
  placeOfSupply?: string;
  referenceNumber?: string;
  poNumber?: string;
  shippingAddress?: string;
  billingAddress?: string;
  items: DocumentItem[];
}

export interface CreateDocumentResponse {
  document: {
    id: number;
    documentNumber: string;
    type: DocumentType;
    status: string;
    customerId: number;
    issueDate: Date;
    dueDate?: Date;
    paymentTermsId?: number;
    currencyId: number;
    exchangeRate: number;
    subtotal: number;
    discountType: DiscountType;
    discountValue: number;
    discountAmount: number;
    taxRate: number;
    taxAmount: number;
    shippingCharges: number;
    adjustment: number;
    total: number;
    notes?: string;
    termsConditions?: string;
    placeOfSupply?: string;
    referenceNumber?: string;
    poNumber?: string;
    shippingAddress?: string;
    billingAddress?: string;
    createdAt: Date;
  };
}

// Creates a new document (invoice, quotation, delivery note, or receipt).
export const createDocument = api<CreateDocumentRequest, CreateDocumentResponse>(
  { expose: true, method: "POST", path: "/documents" },
  async (req) => {
    if (req.items.length === 0) {
      throw APIError.invalidArgument("Document must have at least one item");
    }

    // Verify currency exists
    const currency = await invoicingDB.queryRow`
      SELECT id FROM currencies WHERE id = ${req.currencyId}
    `;

    if (!currency) {
      throw APIError.notFound("Currency not found");
    }

    // Set exchange rate (default to 1 if not provided)
    let exchangeRate = req.exchangeRate || 1;

    // If no exchange rate provided and currency is not the default, try to get it
    if (!req.exchangeRate && req.currencyId) {
      const defaultCurrency = await invoicingDB.queryRow`
        SELECT id FROM currencies WHERE is_default = true LIMIT 1
      `;

      if (defaultCurrency && defaultCurrency.id !== req.currencyId) {
        try {
          // Try to get exchange rate from default currency to document currency
          const rateRow = await invoicingDB.queryRow`
            SELECT rate
            FROM exchange_rates
            WHERE from_currency_id = ${defaultCurrency.id} 
              AND to_currency_id = ${req.currencyId}
              AND effective_date <= ${req.issueDate}
            ORDER BY effective_date DESC
            LIMIT 1
          `;

          if (rateRow) {
            exchangeRate = rateRow.rate;
          } else {
            // Try reverse rate
            const reverseRateRow = await invoicingDB.queryRow`
              SELECT rate
              FROM exchange_rates
              WHERE from_currency_id = ${req.currencyId} 
                AND to_currency_id = ${defaultCurrency.id}
                AND effective_date <= ${req.issueDate}
              ORDER BY effective_date DESC
              LIMIT 1
            `;

            if (reverseRateRow) {
              exchangeRate = 1 / reverseRateRow.rate;
            }
          }
        } catch (error) {
          // If exchange rate lookup fails, keep default of 1
          console.warn("Could not fetch exchange rate, using 1:", error);
        }
      }
    }

    // Calculate item totals with discounts and taxes
    const processedItems = req.items.map(item => {
      let lineSubtotal = item.quantity * item.unitPrice;
      let discountAmount = 0;
      
      if (item.discountType === 'percentage') {
        discountAmount = lineSubtotal * (item.discountValue / 100);
      } else if (item.discountType === 'fixed') {
        discountAmount = item.discountValue;
      }
      
      const lineAfterDiscount = lineSubtotal - discountAmount;
      const taxAmount = lineAfterDiscount * ((item.taxAmount || 0) / 100);
      const lineTotal = lineAfterDiscount + taxAmount;
      
      return {
        ...item,
        discountAmount,
        taxAmount,
        lineTotal
      };
    });

    // Calculate document totals
    const subtotal = processedItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    
    let discountAmount = 0;
    const discountType = req.discountType || 'none';
    const discountValue = req.discountValue || 0;
    
    if (discountType === 'percentage') {
      discountAmount = subtotal * (discountValue / 100);
    } else if (discountType === 'fixed') {
      discountAmount = discountValue;
    }
    
    const subtotalAfterDiscount = subtotal - discountAmount;
    const taxRate = req.taxRate || 0;
    const taxAmount = subtotalAfterDiscount * (taxRate / 100);
    const shippingCharges = req.shippingCharges || 0;
    const adjustment = req.adjustment || 0;
    const total = subtotalAfterDiscount + taxAmount + shippingCharges + adjustment;

    // Generate document number
    const year = new Date().getFullYear();
    const countResult = await invoicingDB.queryRow`
      SELECT COUNT(*) as count FROM documents 
      WHERE type = ${req.type} AND EXTRACT(YEAR FROM created_at) = ${year}
    `;
    const count = (countResult?.count || 0) + 1;
    const prefix = req.type.toUpperCase().charAt(0);
    const documentNumber = `${prefix}${year}-${String(count).padStart(4, '0')}`;

    await invoicingDB.exec`BEGIN`;

    try {
      // Insert document
      const docRow = await invoicingDB.queryRow`
        INSERT INTO documents (
          document_number, type, customer_id, issue_date, due_date, payment_terms_id,
          currency_id, exchange_rate, subtotal, discount_type, discount_value, discount_amount,
          tax_rate, tax_amount, shipping_charges, adjustment, total, notes, terms_conditions,
          place_of_supply, reference_number, po_number, shipping_address, billing_address
        )
        VALUES (
          ${documentNumber}, ${req.type}, ${req.customerId}, ${req.issueDate}, ${req.dueDate || null},
          ${req.paymentTermsId || null}, ${req.currencyId}, ${exchangeRate},
          ${subtotal}, ${discountType}, ${discountValue}, ${discountAmount}, ${taxRate}, ${taxAmount},
          ${shippingCharges}, ${adjustment}, ${total}, ${req.notes || null}, ${req.termsConditions || null},
          ${req.placeOfSupply || null}, ${req.referenceNumber || null}, ${req.poNumber || null},
          ${req.shippingAddress || null}, ${req.billingAddress || null}
        )
        RETURNING id, document_number, type, status, customer_id, issue_date, due_date,
                  payment_terms_id, currency_id, exchange_rate, subtotal, discount_type,
                  discount_value, discount_amount, tax_rate, tax_amount, shipping_charges,
                  adjustment, total, notes, terms_conditions, place_of_supply, reference_number,
                  po_number, shipping_address, billing_address, created_at
      `;

      // Insert document items
      for (const item of processedItems) {
        await invoicingDB.exec`
          INSERT INTO document_items (
            document_id, product_id, product_name, description, quantity, unit_price, line_total,
            tax_rate_id, tax_amount, discount_type, discount_value, discount_amount, hsn_code
          )
          VALUES (
            ${docRow!.id}, ${item.productId || null}, ${item.productName}, 
            ${item.description || null}, ${item.quantity}, ${item.unitPrice}, ${item.lineTotal},
            ${item.taxRateId || null}, ${item.taxAmount}, ${item.discountType || 'none'},
            ${item.discountValue || 0}, ${item.discountAmount}, ${item.hsnCode || null}
          )
        `;
      }

      await invoicingDB.exec`COMMIT`;

      return {
        document: {
          id: docRow!.id,
          documentNumber: docRow!.document_number,
          type: docRow!.type,
          status: docRow!.status,
          customerId: docRow!.customer_id,
          issueDate: docRow!.issue_date,
          dueDate: docRow!.due_date,
          paymentTermsId: docRow!.payment_terms_id,
          currencyId: docRow!.currency_id,
          exchangeRate: docRow!.exchange_rate,
          subtotal: docRow!.subtotal,
          discountType: docRow!.discount_type,
          discountValue: docRow!.discount_value,
          discountAmount: docRow!.discount_amount,
          taxRate: docRow!.tax_rate,
          taxAmount: docRow!.tax_amount,
          shippingCharges: docRow!.shipping_charges,
          adjustment: docRow!.adjustment,
          total: docRow!.total,
          notes: docRow!.notes,
          termsConditions: docRow!.terms_conditions,
          placeOfSupply: docRow!.place_of_supply,
          referenceNumber: docRow!.reference_number,
          poNumber: docRow!.po_number,
          shippingAddress: docRow!.shipping_address,
          billingAddress: docRow!.billing_address,
          createdAt: docRow!.created_at,
        },
      };
    } catch (error) {
      await invoicingDB.exec`ROLLBACK`;
      throw error;
    }
  }
);
