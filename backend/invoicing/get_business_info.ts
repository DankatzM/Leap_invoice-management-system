import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { BusinessInfo } from "./types";

export interface GetBusinessInfoResponse {
  businessInfo: BusinessInfo | null;
}

// Retrieves business information.
export const getBusinessInfo = api<void, GetBusinessInfoResponse>(
  { expose: true, method: "GET", path: "/business-info" },
  async () => {
    const row = await invoicingDB.queryRow`
      SELECT id, company_name, company_logo, address, city, state, postal_code, country,
             phone, email, website, tax_number, gst_number, bank_name, bank_account_number,
             bank_ifsc, created_at, updated_at
      FROM business_info
      ORDER BY id DESC
      LIMIT 1
    `;

    if (!row) {
      return { businessInfo: null };
    }

    const businessInfo: BusinessInfo = {
      id: row.id,
      companyName: row.company_name,
      companyLogo: row.company_logo,
      address: row.address,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      country: row.country,
      phone: row.phone,
      email: row.email,
      website: row.website,
      taxNumber: row.tax_number,
      gstNumber: row.gst_number,
      bankName: row.bank_name,
      bankAccountNumber: row.bank_account_number,
      bankIfsc: row.bank_ifsc,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    return { businessInfo };
  }
);
