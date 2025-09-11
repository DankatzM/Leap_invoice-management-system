import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { ExchangeRate } from "./types";

export interface CreateExchangeRateRequest {
  fromCurrencyId: number;
  toCurrencyId: number;
  rate: number;
  effectiveDate: Date;
}

export interface CreateExchangeRateResponse {
  exchangeRate: ExchangeRate;
}

// Creates a new exchange rate between two currencies.
export const createExchangeRate = api<CreateExchangeRateRequest, CreateExchangeRateResponse>(
  { expose: true, method: "POST", path: "/exchange-rates" },
  async (req) => {
    if (req.fromCurrencyId === req.toCurrencyId) {
      throw APIError.invalidArgument("From and to currencies cannot be the same");
    }

    if (req.rate <= 0) {
      throw APIError.invalidArgument("Exchange rate must be greater than 0");
    }

    // Check if currencies exist
    const [fromCurrency, toCurrency] = await Promise.all([
      invoicingDB.queryRow`SELECT id FROM currencies WHERE id = ${req.fromCurrencyId}`,
      invoicingDB.queryRow`SELECT id FROM currencies WHERE id = ${req.toCurrencyId}`
    ]);

    if (!fromCurrency) {
      throw APIError.notFound("From currency not found");
    }

    if (!toCurrency) {
      throw APIError.notFound("To currency not found");
    }

    const row = await invoicingDB.queryRow`
      INSERT INTO exchange_rates (from_currency_id, to_currency_id, rate, effective_date)
      VALUES (${req.fromCurrencyId}, ${req.toCurrencyId}, ${req.rate}, ${req.effectiveDate})
      RETURNING id, from_currency_id, to_currency_id, rate, effective_date, created_at
    `;

    return {
      exchangeRate: {
        id: row!.id,
        fromCurrencyId: row!.from_currency_id,
        toCurrencyId: row!.to_currency_id,
        rate: row!.rate,
        effectiveDate: row!.effective_date,
        createdAt: row!.created_at,
      },
    };
  }
);
