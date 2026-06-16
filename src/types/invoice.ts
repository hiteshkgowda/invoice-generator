export type Currency = "INR" | "USD" | "EUR";

export interface BusinessDetails {
  name: string;
  address: string;
  email: string;
  phone: string;
}

export interface ClientDetails {
  name: string;
  company: string;
  email: string;
  address: string;
}

export interface InvoiceInfo {
  number: string;
  date: string;
  dueDate: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  business: BusinessDetails;
  client: ClientDetails;
  info: InvoiceInfo;
  items: LineItem[];
  taxRate: number;
  currency: Currency;
  notes: string;
}

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
}

export interface ValidationErrors {
  [key: string]: string;
}
