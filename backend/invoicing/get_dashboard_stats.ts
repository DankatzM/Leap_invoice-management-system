import { api } from "encore.dev/api";
import { invoicingDB } from "./db";
import type { DashboardStats, Document, Payment } from "./types";

export interface GetDashboardStatsResponse {
  stats: DashboardStats;
}

// Retrieves comprehensive dashboard statistics.
export const getDashboardStats = api<void, GetDashboardStatsResponse>(
  { expose: true, method: "GET", path: "/dashboard/stats" },
  async () => {
    // Get basic counts
    const [documentsCount, customersCount, productsCount, expensesTotal] = await Promise.all([
      invoicingDB.queryRow`SELECT COUNT(*) as count FROM documents`,
      invoicingDB.queryRow`SELECT COUNT(*) as count FROM customers`,
      invoicingDB.queryRow`SELECT COUNT(*) as count FROM products`,
      invoicingDB.queryRow`SELECT COALESCE(SUM(total_amount), 0) as total FROM expenses`,
    ]);

    // Get invoice statistics
    const invoiceStats = await invoicingDB.queryRow`
      SELECT 
        COUNT(*) as total_invoices,
        COALESCE(SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END), 0) as total_revenue,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) as paid_invoices,
        COUNT(CASE WHEN status IN ('draft', 'sent') THEN 1 END) as pending_invoices,
        COUNT(CASE WHEN status = 'overdue' THEN 1 END) as overdue_invoices
      FROM documents 
      WHERE type = 'invoice'
    `;

    // Get recent documents
    const recentDocsRows = await invoicingDB.queryAll`
      SELECT 
        d.id, d.document_number, d.type, d.status, d.customer_id, d.issue_date, d.due_date,
        d.subtotal, d.discount_type, d.discount_value, d.discount_amount, d.tax_rate, d.tax_amount, 
        d.shipping_charges, d.adjustment, d.total, d.notes, d.created_at, d.updated_at,
        c.name as customer_name, c.email as customer_email
      FROM documents d
      JOIN customers c ON d.customer_id = c.id
      ORDER BY d.created_at DESC
      LIMIT 5
    `;

    const recentDocuments: Document[] = recentDocsRows.map((row) => ({
      id: row.id,
      documentNumber: row.document_number,
      type: row.type,
      status: row.status,
      customerId: row.customer_id,
      customer: {
        id: row.customer_id,
        name: row.customer_name,
        email: row.customer_email,
        customerType: 'individual',
        creditLimit: 0,
        openingBalance: 0,
        createdAt: new Date(),
      },
      issueDate: row.issue_date,
      dueDate: row.due_date,
      exchangeRate: 1,
      subtotal: row.subtotal,
      discountType: row.discount_type || 'none',
      discountValue: row.discount_value || 0,
      discountAmount: row.discount_amount || 0,
      taxRate: row.tax_rate,
      taxAmount: row.tax_amount,
      shippingCharges: row.shipping_charges || 0,
      adjustment: row.adjustment || 0,
      total: row.total,
      notes: row.notes,
      items: [],
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    // Get recent payments
    const recentPaymentsRows = await invoicingDB.queryAll`
      SELECT p.id, p.document_id, p.payment_date, p.amount, p.payment_method, 
             p.reference_number, p.notes, p.created_at
      FROM payments p
      ORDER BY p.created_at DESC
      LIMIT 5
    `;

    const recentPayments: Payment[] = recentPaymentsRows.map((row) => ({
      id: row.id,
      documentId: row.document_id,
      paymentDate: row.payment_date,
      amount: row.amount,
      paymentMethod: row.payment_method,
      referenceNumber: row.reference_number,
      notes: row.notes,
      createdAt: row.created_at,
    }));

    // Get top customers by revenue
    const topCustomersRows = await invoicingDB.queryAll`
      SELECT c.id, c.name, c.email, c.phone, c.address, c.city, c.postal_code, c.country,
             c.customer_type, c.tax_number, c.gst_number, c.payment_terms_id, c.currency_id,
             c.credit_limit, c.opening_balance, c.billing_address, c.shipping_address, c.created_at,
             COALESCE(SUM(d.total), 0) as total_amount
      FROM customers c
      LEFT JOIN documents d ON c.id = d.customer_id AND d.status = 'paid'
      GROUP BY c.id, c.name, c.email, c.phone, c.address, c.city, c.postal_code, c.country,
               c.customer_type, c.tax_number, c.gst_number, c.payment_terms_id, c.currency_id,
               c.credit_limit, c.opening_balance, c.billing_address, c.shipping_address, c.created_at
      ORDER BY total_amount DESC
      LIMIT 5
    `;

    const topCustomers = topCustomersRows.map((row) => ({
      customer: {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        address: row.address,
        city: row.city,
        postalCode: row.postal_code,
        country: row.country,
        customerType: row.customer_type || 'individual',
        taxNumber: row.tax_number,
        gstNumber: row.gst_number,
        paymentTermsId: row.payment_terms_id,
        currencyId: row.currency_id,
        creditLimit: row.credit_limit || 0,
        openingBalance: row.opening_balance || 0,
        billingAddress: row.billing_address,
        shippingAddress: row.shipping_address,
        createdAt: row.created_at,
      },
      totalAmount: row.total_amount,
    }));

    const stats: DashboardStats = {
      totalRevenue: invoiceStats?.total_revenue || 0,
      totalInvoices: invoiceStats?.total_invoices || 0,
      paidInvoices: invoiceStats?.paid_invoices || 0,
      pendingInvoices: invoiceStats?.pending_invoices || 0,
      overdueInvoices: invoiceStats?.overdue_invoices || 0,
      totalCustomers: customersCount?.count || 0,
      totalProducts: productsCount?.count || 0,
      totalExpenses: expensesTotal?.total || 0,
      recentDocuments,
      recentPayments,
      topCustomers,
    };

    return { stats };
  }
);
