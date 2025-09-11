-- Add exchange rates table
CREATE TABLE exchange_rates (
  id BIGSERIAL PRIMARY KEY,
  from_currency_id BIGINT NOT NULL REFERENCES currencies(id),
  to_currency_id BIGINT NOT NULL REFERENCES currencies(id),
  rate DOUBLE PRECISION NOT NULL,
  effective_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT different_currencies CHECK (from_currency_id != to_currency_id),
  CONSTRAINT positive_rate CHECK (rate > 0)
);

-- Add currency support to payments
ALTER TABLE payments ADD COLUMN currency_id BIGINT REFERENCES currencies(id);
ALTER TABLE payments ADD COLUMN exchange_rate DOUBLE PRECISION DEFAULT 1;

-- Update existing payments to use document currency
UPDATE payments SET 
  currency_id = (SELECT currency_id FROM documents WHERE documents.id = payments.document_id),
  exchange_rate = (SELECT exchange_rate FROM documents WHERE documents.id = payments.document_id);

-- Add partially_paid status to documents
ALTER TYPE document_status ADD VALUE 'partially_paid';

-- Add indexes for performance
CREATE INDEX idx_exchange_rates_currencies ON exchange_rates(from_currency_id, to_currency_id);
CREATE INDEX idx_exchange_rates_date ON exchange_rates(effective_date);
CREATE INDEX idx_payments_currency ON payments(currency_id);

-- Insert some common exchange rates (example data)
INSERT INTO exchange_rates (from_currency_id, to_currency_id, rate, effective_date) VALUES
-- USD to other currencies
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'EUR'), 0.85, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'GBP'), 0.73, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'INR'), 83.15, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'CAD'), 1.35, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'AUD'), 1.52, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'USD'), (SELECT id FROM currencies WHERE code = 'JPY'), 149.50, CURRENT_DATE),

-- EUR to other currencies
((SELECT id FROM currencies WHERE code = 'EUR'), (SELECT id FROM currencies WHERE code = 'GBP'), 0.86, CURRENT_DATE),
((SELECT id FROM currencies WHERE code = 'EUR'), (SELECT id FROM currencies WHERE code = 'INR'), 97.85, CURRENT_DATE),

-- GBP to other currencies
((SELECT id FROM currencies WHERE code = 'GBP'), (SELECT id FROM currencies WHERE code = 'INR'), 113.50, CURRENT_DATE);
