import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { BusinessInfo } from "./types";

export interface UpdateBusinessInfoRequest {
  companyName: string;
  companyLogo?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  email?: string;
  website?: string;
  taxNumber?: string;
  gstNumber?: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
}

export interface UpdateBusinessInfoResponse {
  businessInfo: BusinessInfo;
}

// Updates or creates business information.
export const updateBusinessInfo = api<UpdateBusinessInfoRequest, UpdateBusinessInfoResponse>(
  { expose: true, method: "PUT", path: "/business-info" },
  async (req) => {
    // Check if business info exists
    const existingRow = await invoicingDB.queryRow`
      SELECT id FROM business_info ORDER BY id DESC LIMIT 1
    `;

    let row;
    if (existingRow) {
      // Update existing record
      row = await invoicingDB.queryRow`
        UPDATE business_info SET 
          company_name = ${req.companyName},
          company_logo = ${req.companyLogo || null},
          address = ${req.address || null},
          city = ${req.city || null},
          state = ${req.state || null},
          postal_code = ${req.postalCode || null},
          country = ${req.country || null},
          phone = ${req.phone || null},
          email = ${req.email || null},
          website = ${req.website || null},
          tax_number = ${req.taxNumber || null},
          gst_number = ${req.gstNumber || null},
          bank_name = ${req.bankName || null},
          bank_account_number = ${req.bankAccountNumber || null},
          bank_ifsc = ${req.bankIfsc || null},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${existingRow.id}
        RETURNING id, company_name, company_logo, address, city, state, postal_code, country,
                  phone, email, website, tax_number, gst_number, bank_name, bank_account_number,
                  bank_ifsc, created_at, updated_at
      `;
    } else {
      // Create new record
      row = await invoicingDB.queryRow`
        INSERT INTO business_info (
          company_name, company_logo, address, city, state, postal_code, country,
          phone, email, website, tax_number, gst_number, bank_name, bank_account_number, bank_ifsc
        )
        VALUES (
          ${req.companyName}, ${req.companyLogo || null}, ${req.address || null}, 
          ${req.city || null}, ${req.state || null}, ${req.postalCode || null}, 
          ${req.country || null}, ${req.phone || null}, ${req.email || null}, 
          ${req.website || null}, ${req.taxNumber || null}, ${req.gstNumber || null},
          ${req.bankName || null}, ${req.bankAccountNumber || null}, ${req.bankIfsc || null}
        )
        RETURNING id, company_name, company_logo, address, city, state, postal_code, country,
                  phone, email, website, tax_number, gst_number, bank_name, bank_account_number,
                  bank_ifsc, created_at, updated_at
      `;
    }

    return {
      businessInfo: {
        id: row!.id,
        companyName: row!.company_name,
        companyLogo: row!.company_logo,
        address: row!.address,
        city: row!.city,
        state: row!.state,
        postalCode: row!.postal_code,
        country: row!.country,
        phone: row!.phone,
        email: row!.email,
        website: row!.website,
        taxNumber: row!.tax_number,
        gstNumber: row!.gst_number,
        bankName: row!.bank_name,
        bankAccountNumber: row!.bank_account_number,
        bankIfsc: row!.bank_ifsc,
        createdAt: row!.created_at,
        updatedAt: row!.updated_at,
      },
    };
  }
);
