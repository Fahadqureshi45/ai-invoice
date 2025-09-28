
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface CustomerInfo {
  name: string;
  email: string;
  address: string;
  phone?: string;
}

export interface InvoiceData {
  id: string;
  customer: CustomerInfo;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  paymentTerms: string;
  items: InvoiceItem[];
  taxRate: number; // Percentage
}

export interface SuggestedItem {
  description: string;
  rate: number;
}
