
"use client";

import InvoiceForm from '@/components/invoice-form';
import { PreviousInvoices } from '@/components/previous-invoices';
import { Separator } from '@/components/ui/separator';
import type { InvoiceData } from '@/lib/types';
import { FileText } from 'lucide-react';
import React, { useState } from 'react';

export default function Home() {
  const [invoices, setInvoices] = useState<InvoiceData[]>([]);

  const handleInvoiceSaved = (newInvoice: InvoiceData) => {
    setInvoices(prevInvoices => {
      const invoiceExists = prevInvoices.some(inv => inv.id === newInvoice.id);
      if (invoiceExists) {
        return prevInvoices.map(inv => inv.id === newInvoice.id ? newInvoice : inv);
      } else {
        return [...prevInvoices, newInvoice];
      }
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <header className="py-6 px-4 md:px-8 bg-card border-b">
        <div className="container mx-auto flex items-center gap-3">
           <FileText className="h-10 w-10 text-primary" />
          <div>
            <h1 className="text-3xl md:text-4xl font-headline font-bold text-primary">InvoiceEase</h1>
            <p className="text-sm md:text-base text-muted-foreground font-body">Generate professional invoices with ease.</p>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-8 space-y-12">
        <InvoiceForm onInvoiceSaved={handleInvoiceSaved} setInvoices={setInvoices} />
        <Separator />
        <PreviousInvoices invoices={invoices} />
      </main>
      <footer className="py-6 px-4 md:px-8 text-center border-t mt-12">
        <p className="text-sm text-muted-foreground font-body">
          &copy; {new Date().getFullYear()} InvoiceEase. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
