import { api } from "encore.dev/api";
import { invoicingDB } from "./db";

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  unit?: string;
  sku?: string;
  category?: string;
  taxRateId?: number;
  purchasePrice?: number;
  stockQuantity?: number;
  lowStockAlert?: number;
  hsnCode?: string;
  isService?: boolean;
}

export interface CreateProductResponse {
  product: {
    id: number;
    name: string;
    description?: string;
    price: number;
    unit: string;
    sku?: string;
    category?: string;
    taxRateId?: number;
    purchasePrice: number;
    stockQuantity: number;
    lowStockAlert: number;
    hsnCode?: string;
    isService: boolean;
    createdAt: Date;
  };
}

// Creates a new product.
export const createProduct = api<CreateProductRequest, CreateProductResponse>(
  { expose: true, method: "POST", path: "/products" },
  async (req) => {
    const row = await invoicingDB.queryRow`
      INSERT INTO products (
        name, description, price, unit, sku, category, tax_rate_id,
        purchase_price, stock_quantity, low_stock_alert, hsn_code, is_service
      )
      VALUES (
        ${req.name}, ${req.description || null}, ${req.price}, ${req.unit || 'pcs'},
        ${req.sku || null}, ${req.category || null}, ${req.taxRateId || null},
        ${req.purchasePrice || 0}, ${req.stockQuantity || 0}, ${req.lowStockAlert || 0},
        ${req.hsnCode || null}, ${req.isService || false}
      )
      RETURNING id, name, description, price, unit, sku, category, tax_rate_id,
                purchase_price, stock_quantity, low_stock_alert, hsn_code, is_service, created_at
    `;

    return {
      product: {
        id: row!.id,
        name: row!.name,
        description: row!.description,
        price: row!.price,
        unit: row!.unit,
        sku: row!.sku,
        category: row!.category,
        taxRateId: row!.tax_rate_id,
        purchasePrice: row!.purchase_price,
        stockQuantity: row!.stock_quantity,
        lowStockAlert: row!.low_stock_alert,
        hsnCode: row!.hsn_code,
        isService: row!.is_service,
        createdAt: row!.created_at,
      },
    };
  }
);
