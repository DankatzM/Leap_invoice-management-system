import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { CustomerType } from "./types";

export interface CreateCustomerRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  customerType?: CustomerType;
  taxNumber?: string;
  gstNumber?: string;
  paymentTermsId?: number;
  currencyId?: number;
  creditLimit?: number;
  openingBalance?: number;
  billingAddress?: string;
  shippingAddress?: string;
}

export interface CreateCustomerResponse {
  customer: {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
    customerType: CustomerType;
    taxNumber?: string;
    gstNumber?: string;
    paymentTermsId?: number;
    currencyId?: number;
    creditLimit: number;
    openingBalance: number;
    billingAddress?: string;
    shippingAddress?: string;
    createdAt: Date;
  };
}

// Creates a new customer.
export const createCustomer = api<CreateCustomerRequest, CreateCustomerResponse>(
  { expose: true, method: "POST", path: "/customers" },
  async (req) => {
    const row = await invoicingDB.queryRow`
      INSERT INTO customers (
        name, email, phone, address, city, postal_code, country, customer_type,
        tax_number, gst_number, payment_terms_id, currency_id, credit_limit,
        opening_balance, billing_address, shipping_address
      )
      VALUES (
        ${req.name}, ${req.email || null}, ${req.phone || null}, 
        ${req.address || null}, ${req.city || null}, ${req.postalCode || null}, 
        ${req.country || null}, ${req.customerType || 'individual'},
        ${req.taxNumber || null}, ${req.gstNumber || null}, 
        ${req.paymentTermsId || null}, ${req.currencyId || null},
        ${req.creditLimit || 0}, ${req.openingBalance || 0},
        ${req.billingAddress || null}, ${req.shippingAddress || null}
      )
      RETURNING id, name, email, phone, address, city, postal_code, country,
                customer_type, tax_number, gst_number, payment_terms_id, currency_id,
                credit_limit, opening_balance, billing_address, shipping_address, created_at
    `;

    return {
      customer: {
        id: row!.id,
        name: row!.name,
        email: row!.email,
        phone: row!.phone,
        address: row!.address,
        city: row!.city,
        postalCode: row!.postal_code,
        country: row!.country,
        customerType: row!.customer_type,
        taxNumber: row!.tax_number,
        gstNumber: row!.gst_number,
        paymentTermsId: row!.payment_terms_id,
        currencyId: row!.currency_id,
        creditLimit: row!.credit_limit,
        openingBalance: row!.opening_balance,
        billingAddress: row!.billing_address,
        shippingAddress: row!.shipping_address,
        createdAt: row!.created_at,
      },
    };
  }
);
