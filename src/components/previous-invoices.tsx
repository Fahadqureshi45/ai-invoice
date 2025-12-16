
"use client";

import React, { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { InvoiceSection } from '@/components/invoice-section';
import { InvoicePreviewModal } from '@/components/invoice-preview-modal';
import type { InvoiceData } from '@/lib/types';
import { getCurrencySymbol } from '@/lib/currencies';
import { Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { ScrollArea } from './ui/scroll-area';

interface PreviousInvoicesProps {
  invoices: InvoiceData[];
}

export function PreviousInvoices({ invoices }: PreviousInvoicesProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceData | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  const handlePreview = (invoice: InvoiceData) => {
    setSelectedInvoice(invoice);
    setIsPreviewOpen(true);
  };
  
  if (invoices.length === 0) {
    return null;
  }

  return (
    <InvoiceSection
      title="Previous Invoices"
      headerActions={
        <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)}>
          {isExpanded ? <ChevronUp /> : <ChevronDown />}
        </Button>
      }
    >
      {isExpanded && (
        <>
          <ScrollArea className="h-72">
            <div className="space-y-4">
              {[...invoices].reverse().map((invoice) => {
                const currencySymbol = getCurrencySymbol(invoice.currency);
                const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);

                const discountAmount = (() => {
                  const value = invoice.discountValue || 0;
                  if (invoice.discountType === 'fixed') {
                    return value > subtotal ? subtotal : value;
                  }
                  if (invoice.discountType === 'percentage') {
                    return subtotal * (value / 100);
                  }
                  return 0;
                })();

                const taxableAmount = subtotal - discountAmount;
                const taxAmount = taxableAmount * (invoice.taxRate / 100);
                const total = taxableAmount + taxAmount + (invoice.shippingCost || 0);

                return (
                  <Card key={invoice.id} className="flex items-center justify-between p-4 shadow-sm">
                    <div className="grid gap-1">
                      <p className="font-semibold font-body text-primary">
                        {invoice.invoiceNumber} - {invoice.customer.name}
                      </p>
                      <p className="text-sm text-muted-foreground font-body">
                        Due: {invoice.dueDate ? format(new Date(invoice.dueDate), 'MMM-dd-yyyy') : 'N/A'} | Total: {currencySymbol}{total.toFixed(2)}
                      </p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handlePreview(invoice)}>
                      <Eye className="mr-2 h-4 w-4" /> View
                    </Button>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
          <InvoicePreviewModal
            isOpen={isPreviewOpen}
            onOpenChange={setIsPreviewOpen}
            invoiceData={selectedInvoice}
          />
        </>
      )}
    </InvoiceSection>
  );
}
