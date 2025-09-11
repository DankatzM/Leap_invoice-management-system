import { api, APIError } from "encore.dev/api";
import { invoicingDB } from "./db";

export interface GetExchangeRateRequest {
  fromCurrencyId: number;
  toCurrencyId: number;
  date?: Date;
}

export interface GetExchangeRateResponse {
  rate: number;
  effectiveDate: Date;
}

// Retrieves the exchange rate between two currencies for a specific date.
export const getExchangeRate = api<GetExchangeRateRequest, GetExchangeRateResponse>(
  { expose: true, method: "GET", path: "/exchange-rates/:fromCurrencyId/:toCurrencyId" },
  async (req) => {
    if (req.fromCurrencyId === req.toCurrencyId) {
      return {
        rate: 1,
        effectiveDate: new Date(),
      };
    }

    const effectiveDate = req.date || new Date();

    // First try to find direct exchange rate
    let rateRow = await invoicingDB.queryRow`
      SELECT rate, effective_date
      FROM exchange_rates
      WHERE from_currency_id = ${req.fromCurrencyId} 
        AND to_currency_id = ${req.toCurrencyId}
        AND effective_date <= ${effectiveDate}
      ORDER BY effective_date DESC
      LIMIT 1
    `;

    if (rateRow) {
      return {
        rate: rateRow.rate,
        effectiveDate: rateRow.effective_date,
      };
    }

    // Try reverse rate (1 / rate)
    rateRow = await invoicingDB.queryRow`
      SELECT rate, effective_date
      FROM exchange_rates
      WHERE from_currency_id = ${req.toCurrencyId} 
        AND to_currency_id = ${req.fromCurrencyId}
        AND effective_date <= ${effectiveDate}
      ORDER BY effective_date DESC
      LIMIT 1
    `;

    if (rateRow) {
      return {
        rate: 1 / rateRow.rate,
        effectiveDate: rateRow.effective_date,
      };
    }

    throw APIError.notFound("Exchange rate not found for the specified currencies and date");
  }
);
