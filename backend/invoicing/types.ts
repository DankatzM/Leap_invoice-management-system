export type DocumentType = "invoice" | "quotation" | "delivery_note" | "receipt";
export type DocumentStatus = "draft" | "sent" | "paid" | "partially_paid" | "overdue" | "cancelled";
export type CustomerType = "individual" | "business";
export type DiscountType = "none" | "percentage" | "fixed";
export type PaymentMethod = "cash" | "bank_transfer" | "check" | "credit_card" | "paypal" | "stripe" | "razorpay";
export type PurchaseOrderStatus = "draft" | "sent" | "confirmed" | "received" | "cancelled";
export type RecurringFrequency = "weekly" | "monthly" | "quarterly" | "yearly";

export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  customerType: CustomerType;
  taxNumber?: string;
  gstNumber?: string;
  paymentTermsId?: number;
  currencyId?: number;
  creditLimit: number;
  openingBalance: number;
  billingAddress?: string;
  shippingAddress?: string;
  createdAt: Date;
}

export interface Product {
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
}

export interface DocumentItem {
  id?: number;
  productId?: number;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  taxRateId?: number;
  taxAmount: number;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  hsnCode?: string;
}

export interface Document {
  id: number;
  documentNumber: string;
  type: DocumentType;
  status: DocumentStatus;
  customerId: number;
  customer?: Customer;
  issueDate: Date;
  dueDate?: Date;
  paymentTermsId?: number;
  currencyId?: number;
  currency?: Currency;
  exchangeRate: number;
  subtotal: number;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  shippingCharges: number;
  adjustment: number;
  total: number;
  notes?: string;
  termsConditions?: string;
  placeOfSupply?: string;
  referenceNumber?: string;
  poNumber?: string;
  shippingAddress?: string;
  billingAddress?: string;
  items: DocumentItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentTerms {
  id: number;
  name: string;
  days: number;
  isDefault: boolean;
  createdAt: Date;
}

export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  isDefault: boolean;
  createdAt: Date;
}

export interface ExchangeRate {
  id: number;
  fromCurrencyId: number;
  toCurrencyId: number;
  rate: number;
  effectiveDate: Date;
  createdAt: Date;
}

export interface TaxRate {
  id: number;
  name: string;
  rate: number;
  isDefault: boolean;
  createdAt: Date;
}

export interface BusinessInfo {
  id: number;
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
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: number;
  documentId: number;
  paymentDate: Date;
  amount: number;
  currencyId?: number;
  exchangeRate?: number;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
  createdAt: Date;
}

export interface Expense {
  id: number;
  expenseNumber: string;
  vendorName: string;
  expenseDate: Date;
  category?: string;
  amount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod?: string;
  referenceNumber?: string;
  description?: string;
  receiptUrl?: string;
  createdAt: Date;
}

export interface PurchaseOrder {
  id: number;
  poNumber: string;
  vendorName: string;
  vendorEmail?: string;
  vendorPhone?: string;
  vendorAddress?: string;
  issueDate: Date;
  deliveryDate?: Date;
  status: PurchaseOrderStatus;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  notes?: string;
  termsConditions?: string;
  items: PurchaseOrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseOrderItem {
  id?: number;
  productId?: number;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  receivedQuantity: number;
}

export interface RecurringInvoice {
  id: number;
  templateDocumentId: number;
  frequency: RecurringFrequency;
  intervalCount: number;
  startDate: Date;
  endDate?: Date;
  nextInvoiceDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentTemplate {
  id: number;
  name: string;
  templateType: DocumentType;
  isDefault: boolean;
  headerColor: string;
  fontFamily: string;
  logoPosition: string;
  showLogo: boolean;
  showCompanyAddress: boolean;
  showPaymentTerms: boolean;
  footerText?: string;
  createdAt: Date;
}

export interface DashboardStats {
  totalRevenue: number;
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalCustomers: number;
  totalProducts: number;
  totalExpenses: number;
  recentDocuments: Document[];
  recentPayments: Payment[];
  topCustomers: { customer: Customer; totalAmount: number }[];
}
