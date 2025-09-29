
"use client";

import React from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { InvoiceData } from '@/lib/types';
import { getCurrencySymbol } from '@/lib/currencies';
import { Separator } from './ui/separator';
import Image from 'next/image';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoicePreviewModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceData: InvoiceData | null;
}

const paymentMethodLabels = {
  bank: 'Bank details',
  paypal: 'PayPal',
  binance: 'Binance Pay',
  crypto: 'Crypto Currency',
};

export function InvoicePreviewModal({ isOpen, onOpenChange, invoiceData }: InvoicePreviewModalProps) {
  if (!invoiceData) return null;

  const currencySymbol = getCurrencySymbol(invoiceData.currency);
  const subtotal = invoiceData.items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  
  const discountAmount = React.useMemo(() => {
    const value = invoiceData.discountValue || 0;
    if (invoiceData.discountType === 'fixed') {
      return value > subtotal ? subtotal : value;
    }
    if (invoiceData.discountType === 'percentage') {
      return subtotal * (value / 100);
    }
    return 0;
  }, [subtotal, invoiceData.discountType, invoiceData.discountValue]);

  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (invoiceData.taxRate / 100);
  const total = taxableAmount + taxAmount + (invoiceData.shippingCost || 0);

  const { company: companyInfo } = invoiceData;

  const titleId = "invoice-preview-title";
  const descriptionId = "invoice-preview-description";
  
  const handleDownloadPdf = () => {
    const input = document.getElementById('invoice-preview-content');
    if (input) {
      // The idea is to have a virtual canvas with higher resolution
      // that is wider than the screen to capture the full content without overflow issues.
      const canvasWidth = 1080; // A good width for a standard A4 page
      html2canvas(input, { 
        scale: 2, // Higher scale for better quality
        useCORS: true,
        width: canvasWidth, // Set a fixed width for the canvas
        windowWidth: canvasWidth, // Force the window width to match
      }).then((canvas) => {
        const imgData = canvas.toDataURL('image/jpeg', 0.8);
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();

        const canvasAspectRatio = canvas.width / canvas.height;
        let imgWidth = pdfWidth;
        let imgHeight = imgWidth / canvasAspectRatio;

        // If the image height is greater than the PDF height, scale it down.
        if (imgHeight > pdfHeight) {
          imgHeight = pdfHeight;
          imgWidth = imgHeight * canvasAspectRatio;
        }

        const x = (pdfWidth - imgWidth) / 2; // Center the image
        const y = 0;

        pdf.addImage(imgData, 'JPEG', x, y, imgWidth, imgHeight);
        pdf.save(`invoice-${invoiceData.invoiceNumber}.pdf`);
      });
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent 
        className="max-w-4xl font-body"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <DialogHeader>
          <DialogTitle id={titleId} className="font-headline text-2xl text-primary">Invoice Preview</DialogTitle>
          <DialogDescription id={descriptionId} className="font-body">Review the invoice details below.</DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh] p-1">
          <div className="p-6 border rounded-lg bg-card text-card-foreground min-w-[700px]" id="invoice-preview-content">
            {/* Header */}
            <div className="flex justify-between items-start mb-8 pb-4 border-b">
               <div className="flex items-center gap-4">
                {companyInfo.logoUrl && (
                  <div className="relative w-24 h-24">
                    <Image src={companyInfo.logoUrl} alt={`${companyInfo.name} logo`} layout="fill" objectFit="contain" />
                  </div>
                )}
                <div>
                  <h1 className="text-3xl font-headline font-bold text-primary">{companyInfo.name}</h1>
                </div>
              </div>
               <div className="text-right">
                <h2 className="text-4xl font-headline font-semibold uppercase text-muted-foreground">Invoice</h2>
              </div>
            </div>
            
            {/* From, To, Details */}
            <div className="grid grid-cols-3 gap-8 mb-8 text-sm">
                <div className="space-y-1">
                  <h3 className="font-headline font-semibold mb-2 text-primary whitespace-nowrap">Your Company</h3>
                  <p className="font-bold">{companyInfo.name}</p>
                  <p className="whitespace-pre-wrap">{companyInfo.address}</p>
                  <p>{companyInfo.email}</p>
                  {companyInfo.phone && <p>{companyInfo.phone}</p>}
                </div>
                <div className="space-y-1">
                  <h3 className="font-headline font-semibold mb-2 text-primary whitespace-nowrap">Customer Information</h3>
                  <p className="font-bold">{invoiceData.customer.name}</p>
                  <p className="whitespace-pre-wrap">{invoiceData.customer.address}</p>
                  <p>{invoiceData.customer.email}</p>
                  {invoiceData.customer.phone && <p>{invoiceData.customer.phone}</p>}
                </div>
                <div className="text-right space-y-1">
                  <h3 className="font-headline font-semibold mb-2 text-primary whitespace-nowrap">Invoice Details</h3>
                  <p><strong>Invoice #:</strong> {invoiceData.invoiceNumber}</p>
                  <p><strong>Date:</strong> {format(invoiceData.invoiceDate, 'PPP')}</p>
                  <p><strong>Due Date:</strong> {format(invoiceData.dueDate, 'PPP')}</p>
                </div>
            </div>

            {/* Items Table */}
            <table className="w-full mb-8">
              <thead>
                <tr className="border-b bg-muted">
                  <th className="text-left p-2 font-headline">Description</th>
                  <th className="text-right p-2 font-headline">Quantity</th>
                  <th className="text-right p-2 font-headline">Rate</th>
                  <th className="text-right p-2 font-headline">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceData.items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2">{item.description}</td>
                    <td className="text-right p-2">{item.quantity}</td>
                    <td className="text-right p-2">{currencySymbol}{item.rate.toFixed(2)}</td>
                    <td className="text-right p-2">{currencySymbol}{(item.quantity * item.rate).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <Separator className="my-4" />

            {/* Summary */}
            <div className="flex justify-end mb-8">
              <div className="w-1/2 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{currencySymbol}{subtotal.toFixed(2)}</span>
                </div>
                {(invoiceData.discountValue || 0) > 0 && (
                  <div className="flex justify-between text-destructive">
                    <span>
                      Discount 
                      {invoiceData.discountType === 'percentage' && ` (${invoiceData.discountValue}%)`}
                      :
                    </span>
                    <span>-{currencySymbol}{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax ({invoiceData.taxRate}%):</span>
                  <span>{currencySymbol}{taxAmount.toFixed(2)}</span>
                </div>
                 {(invoiceData.shippingCost || 0) > 0 && (
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>{currencySymbol}{invoiceData.shippingCost.toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold text-lg text-primary pt-1">
                  <span>Total:</span>
                  <span>{currencySymbol}{total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Terms, Notes & Payment Method */}
            <div className="space-y-4 text-sm text-muted-foreground">
              {invoiceData.paymentMethod && (
                <div>
                  <h4 className="font-headline font-semibold mb-1 text-card-foreground">Payment Method</h4>
                  <p>{paymentMethodLabels[invoiceData.paymentMethod]}</p>
                   {invoiceData.paymentDetails && (
                    <div className="whitespace-pre-wrap p-2 mt-1 bg-muted rounded-md text-xs">
                      {invoiceData.paymentDetails}
                    </div>
                  )}
                </div>
              )}
              {invoiceData.paymentTerms && (
                <div>
                  <h4 className="font-headline font-semibold mb-1 text-card-foreground">Terms</h4>
                  <p className="whitespace-pre-wrap">{invoiceData.paymentTerms}</p>
                </div>
              )}
              {invoiceData.notes && (
                <div>
                  <h4 className="font-headline font-semibold mb-1 text-card-foreground">Notes</h4>
                  <p className="whitespace-pre-wrap">{invoiceData.notes}</p>
                </div>
              )}
            </div>
            
            <div className="mt-8 text-center text-xs text-muted-foreground">
              <p>Thank you for your business!</p>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button type="button" variant="outline" className="font-body">
              Close
            </Button>
          </DialogClose>
          <Button 
            type="button" 
            className="font-body bg-primary hover:bg-primary/90" 
            onClick={handleDownloadPdf}
            aria-label="Download Invoice as PDF"
          >
            Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
