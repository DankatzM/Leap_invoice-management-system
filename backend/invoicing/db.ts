import { SQLDatabase } from "encore.dev/storage/sqldb";

export const invoicingDB = new SQLDatabase("invoicing", {
  migrations: "./migrations",
});
