-- Add business/company information
CREATE TABLE business_info (
  id BIGSERIAL PRIMARY KEY,
  company_name TEXT NOT NULL,
  company_logo TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  tax_number TEXT,
  gst_number TEXT,
  bank_name TEXT,
  bank_account_number TEXT,
  bank_ifsc TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add payment terms
CREATE TABLE payment_terms (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  days INTEGER NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default payment terms
INSERT INTO payment_terms (name, days, is_default) VALUES 
('Net 15', 15, FALSE),
('Net 30', 30, TRUE),
('Net 45', 45, FALSE),
('Net 60', 60, FALSE),
('Due on Receipt', 0, FALSE);

-- Add currencies
CREATE TABLE currencies (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  symbol TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert common currencies
INSERT INTO currencies (code, name, symbol, is_default) VALUES 
('USD', 'US Dollar', '$', TRUE),
('EUR', 'Euro', '€', FALSE),
('GBP', 'British Pound', '£', FALSE),
('INR', 'Indian Rupee', '₹', FALSE),
('CAD', 'Canadian Dollar', 'C$', FALSE),
('AUD', 'Australian Dollar', 'A$', FALSE),
('JPY', 'Japanese Yen', '¥', FALSE);

-- Add taxes/GST
CREATE TABLE tax_rates (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  rate DOUBLE PRECISION NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert common tax rates
INSERT INTO tax_rates (name, rate, is_default) VALUES 
('No Tax', 0, FALSE),
('GST 5%', 5, FALSE),
('GST 12%', 12, FALSE),
('GST 18%', 18, TRUE),
('GST 28%', 28, FALSE),
('VAT 10%', 10, FALSE),
('Sales Tax 8%', 8, FALSE);

-- Enhance customers table
ALTER TABLE customers ADD COLUMN customer_type TEXT DEFAULT 'individual';
ALTER TABLE customers ADD COLUMN tax_number TEXT;
ALTER TABLE customers ADD COLUMN gst_number TEXT;
ALTER TABLE customers ADD COLUMN payment_terms_id BIGINT REFERENCES payment_terms(id);
ALTER TABLE customers ADD COLUMN currency_id BIGINT REFERENCES currencies(id);
ALTER TABLE customers ADD COLUMN credit_limit DOUBLE PRECISION DEFAULT 0;
ALTER TABLE customers ADD COLUMN opening_balance DOUBLE PRECISION DEFAULT 0;
ALTER TABLE customers ADD COLUMN billing_address TEXT;
ALTER TABLE customers ADD COLUMN shipping_address TEXT;

-- Enhance products table
ALTER TABLE products ADD COLUMN sku TEXT UNIQUE;
ALTER TABLE products ADD COLUMN category TEXT;
ALTER TABLE products ADD COLUMN tax_rate_id BIGINT REFERENCES tax_rates(id);
ALTER TABLE products ADD COLUMN purchase_price DOUBLE PRECISION DEFAULT 0;
ALTER TABLE products ADD COLUMN stock_quantity DOUBLE PRECISION DEFAULT 0;
ALTER TABLE products ADD COLUMN low_stock_alert DOUBLE PRECISION DEFAULT 0;
ALTER TABLE products ADD COLUMN hsn_code TEXT;
ALTER TABLE products ADD COLUMN is_service BOOLEAN DEFAULT FALSE;

-- Enhance documents table
ALTER TABLE documents ADD COLUMN payment_terms_id BIGINT REFERENCES payment_terms(id);
ALTER TABLE documents ADD COLUMN currency_id BIGINT REFERENCES currencies(id);
ALTER TABLE documents ADD COLUMN exchange_rate DOUBLE PRECISION DEFAULT 1;
ALTER TABLE documents ADD COLUMN discount_type TEXT DEFAULT 'none'; -- 'none', 'percentage', 'fixed'
ALTER TABLE documents ADD COLUMN discount_value DOUBLE PRECISION DEFAULT 0;
ALTER TABLE documents ADD COLUMN discount_amount DOUBLE PRECISION DEFAULT 0;
ALTER TABLE documents ADD COLUMN shipping_charges DOUBLE PRECISION DEFAULT 0;
ALTER TABLE documents ADD COLUMN adjustment DOUBLE PRECISION DEFAULT 0;
ALTER TABLE documents ADD COLUMN terms_conditions TEXT;
ALTER TABLE documents ADD COLUMN place_of_supply TEXT;
ALTER TABLE documents ADD COLUMN reference_number TEXT;
ALTER TABLE documents ADD COLUMN po_number TEXT;
ALTER TABLE documents ADD COLUMN shipping_address TEXT;
ALTER TABLE documents ADD COLUMN billing_address TEXT;

-- Enhance document_items table
ALTER TABLE document_items ADD COLUMN tax_rate_id BIGINT REFERENCES tax_rates(id);
ALTER TABLE document_items ADD COLUMN tax_amount DOUBLE PRECISION DEFAULT 0;
ALTER TABLE document_items ADD COLUMN discount_type TEXT DEFAULT 'none';
ALTER TABLE document_items ADD COLUMN discount_value DOUBLE PRECISION DEFAULT 0;
ALTER TABLE document_items ADD COLUMN discount_amount DOUBLE PRECISION DEFAULT 0;
ALTER TABLE document_items ADD COLUMN hsn_code TEXT;

-- Add payment records
CREATE TABLE payments (
  id BIGSERIAL PRIMARY KEY,
  document_id BIGINT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  payment_date DATE NOT NULL,
  amount DOUBLE PRECISION NOT NULL,
  payment_method TEXT NOT NULL, -- 'cash', 'bank_transfer', 'check', 'credit_card', 'paypal', 'stripe', 'razorpay'
  reference_number TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add expenses
CREATE TABLE expenses (
  id BIGSERIAL PRIMARY KEY,
  expense_number TEXT NOT NULL UNIQUE,
  vendor_name TEXT NOT NULL,
  expense_date DATE NOT NULL,
  category TEXT,
  amount DOUBLE PRECISION NOT NULL,
  tax_amount DOUBLE PRECISION DEFAULT 0,
  total_amount DOUBLE PRECISION NOT NULL,
  payment_method TEXT,
  reference_number TEXT,
  description TEXT,
  receipt_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add recurring invoices
CREATE TABLE recurring_invoices (
  id BIGSERIAL PRIMARY KEY,
  template_document_id BIGINT NOT NULL REFERENCES documents(id),
  frequency TEXT NOT NULL, -- 'weekly', 'monthly', 'quarterly', 'yearly'
  interval_count INTEGER NOT NULL DEFAULT 1,
  start_date DATE NOT NULL,
  end_date DATE,
  next_invoice_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add purchase orders
CREATE TYPE purchase_order_status AS ENUM ('draft', 'sent', 'confirmed', 'received', 'cancelled');

CREATE TABLE purchase_orders (
  id BIGSERIAL PRIMARY KEY,
  po_number TEXT NOT NULL UNIQUE,
  vendor_name TEXT NOT NULL,
  vendor_email TEXT,
  vendor_phone TEXT,
  vendor_address TEXT,
  issue_date DATE NOT NULL,
  delivery_date DATE,
  status purchase_order_status NOT NULL DEFAULT 'draft',
  subtotal DOUBLE PRECISION NOT NULL DEFAULT 0,
  tax_rate DOUBLE PRECISION NOT NULL DEFAULT 0,
  tax_amount DOUBLE PRECISION NOT NULL DEFAULT 0,
  total DOUBLE PRECISION NOT NULL DEFAULT 0,
  notes TEXT,
  terms_conditions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE purchase_order_items (
  id BIGSERIAL PRIMARY KEY,
  purchase_order_id BIGINT NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  product_id BIGINT REFERENCES products(id),
  product_name TEXT NOT NULL,
  description TEXT,
  quantity DOUBLE PRECISION NOT NULL,
  unit_price DOUBLE PRECISION NOT NULL,
  line_total DOUBLE PRECISION NOT NULL,
  received_quantity DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add document templates
CREATE TABLE document_templates (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  template_type TEXT NOT NULL, -- 'invoice', 'quotation', 'delivery_note', 'receipt'
  is_default BOOLEAN DEFAULT FALSE,
  header_color TEXT DEFAULT '#3b82f6',
  font_family TEXT DEFAULT 'Inter',
  logo_position TEXT DEFAULT 'left', -- 'left', 'center', 'right'
  show_logo BOOLEAN DEFAULT TRUE,
  show_company_address BOOLEAN DEFAULT TRUE,
  show_payment_terms BOOLEAN DEFAULT TRUE,
  footer_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add default template
INSERT INTO document_templates (name, template_type, is_default, footer_text) VALUES 
('Default Invoice Template', 'invoice', TRUE, 'Thank you for your business!');

-- Add reports and analytics tables
CREATE TABLE document_analytics (
  id BIGSERIAL PRIMARY KEY,
  date DATE NOT NULL,
  document_type TEXT NOT NULL,
  total_documents INTEGER DEFAULT 0,
  total_amount DOUBLE PRECISION DEFAULT 0,
  paid_amount DOUBLE PRECISION DEFAULT 0,
  pending_amount DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(date, document_type)
);

-- Create indexes for better performance
CREATE INDEX idx_customers_customer_type ON customers(customer_type);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_documents_reference_number ON documents(reference_number);
CREATE INDEX idx_documents_po_number ON documents(po_number);
CREATE INDEX idx_payments_document_id ON payments(document_id);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);
CREATE INDEX idx_expenses_expense_date ON expenses(expense_date);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_document_analytics_date ON document_analytics(date);
