import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { ExchangeRate } from "./types";

export interface ListExchangeRatesResponse {
  exchangeRates: (ExchangeRate & {
    fromCurrency: { code: string; name: string; symbol: string };
    toCurrency: { code: string; name: string; symbol: string };
  })[];
}

// Retrieves all exchange rates with currency details.
export const listExchangeRates = api<void, ListExchangeRatesResponse>(
  { expose: true, method: "GET", path: "/exchange-rates" },
  async () => {
    const rows = await invoicingDB.queryAll`
      SELECT 
        er.id, er.from_currency_id, er.to_currency_id, er.rate, er.effective_date, er.created_at,
        fc.code as from_code, fc.name as from_name, fc.symbol as from_symbol,
        tc.code as to_code, tc.name as to_name, tc.symbol as to_symbol
      FROM exchange_rates er
      JOIN currencies fc ON er.from_currency_id = fc.id
      JOIN currencies tc ON er.to_currency_id = tc.id
      ORDER BY er.effective_date DESC, er.created_at DESC
    `;

    const exchangeRates = rows.map((row) => ({
      id: row.id,
      fromCurrencyId: row.from_currency_id,
      toCurrencyId: row.to_currency_id,
      rate: row.rate,
      effectiveDate: row.effective_date,
      createdAt: row.created_at,
      fromCurrency: {
        code: row.from_code,
        name: row.from_name,
        symbol: row.from_symbol,
      },
      toCurrency: {
        code: row.to_code,
        name: row.to_name,
        symbol: row.to_symbol,
      },
    }));

    return { exchangeRates };
  }
);
