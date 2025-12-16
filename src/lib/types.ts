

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

export interface CompanyInfo {
  name: string;
  address: string;
  email: string;
  phone?: string;
  logoUrl?: string;
}

export interface InvoiceData {
  id: string;
  company: CompanyInfo;
  customer: CustomerInfo;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  currency: string;
  paymentMethod: 'bank' | 'paypal' | 'binance' | 'crypto';
  paymentDetails?: string;
  paymentTerms?: string;
  items: InvoiceItem[];
  taxRate: number; // Percentage
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  shippingCost?: number;
  notes?: string;
}

export interface SuggestedItem {
    description: string;
    rate: number;
}


    

    