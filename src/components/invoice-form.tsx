
"use client";

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { InvoiceSection } from '@/components/invoice-section';
import { InvoicePreviewModal } from '@/components/invoice-preview-modal';
import type { InvoiceData } from '@/lib/types';
import { currencies, getCurrencySymbol } from '@/lib/currencies';
import { PlusCircle, Trash2, Save, XCircle, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(0.01, "Quantity must be positive"),
  rate: z.number().min(0, "Rate cannot be negative"),
});

const companyInfoSchema = z.object({
  name: z.string().min(1, "Company name is required"),
  address: z.string().min(1, "Company address is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  logoUrl: z.string().optional(),
});

const toDate = (val: string | Date) => val instanceof Date ? val : parseISO(val);

const invoiceFormSchema = z.object({
  id: z.string(),
  company: companyInfoSchema,
  customer: z.object({
    name: z.string().min(1, "Customer name is required"),
    email: z.string().email("Invalid email address"),
    address: z.string().min(1, "Customer address is required"),
    phone: z.string().optional(),
  }),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.preprocess(toDate, z.date({ required_error: "Invoice date is required" })),
  dueDate: z.preprocess(toDate, z.date({ required_error: "Due date is required" })),
  currency: z.string().min(1, "Currency is required"),
  paymentMethod: z.enum(['bank', 'paypal', 'binance', 'crypto']),
  paymentDetails: z.string().optional(),
  paymentTerms: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  taxRate: z.number().min(0, "Tax rate cannot be negative").max(100, "Tax rate cannot exceed 100"),
  discountType: z.enum(['percentage', 'fixed']).optional(),
  discountValue: z.number().min(0, "Discount cannot be negative").optional(),
  shippingCost: z.number().min(0, "Shipping cost cannot be negative").optional(),
});

interface InvoiceFormProps {
  onInvoiceSaved: (invoice: InvoiceData) => void;
  setInvoices: React.Dispatch<React.SetStateAction<InvoiceData[]>>;
}

const paymentMethodPlaceholders = {
  bank: 'Bank Name: Your Bank\nAccount Number: 123456789\nRouting Number: 987654321',
  paypal: 'your.email@example.com',
  binance: 'Your Binance Pay ID',
  crypto: 'BTC: your-btc-address-here',
};

export default function InvoiceForm({ onInvoiceSaved, setInvoices }: InvoiceFormProps) {
  const { toast } = useToast();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [currentInvoiceDataForPreview, setCurrentInvoiceDataForPreview] = useState<InvoiceData | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const form = useForm<InvoiceData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      id: '',
      company: { name: '', address: '', email: '', phone: '', logoUrl: '' },
      customer: { name: '', email: '', address: '', phone: '' },
      invoiceNumber: '',
      invoiceDate: new Date(),
      dueDate: new Date(),
      currency: 'USD',
      paymentMethod: 'bank',
      paymentDetails: '',
      paymentTerms: 'Net 30 Days',
      notes: 'Thank you for your business!',
      items: [{ id: '', description: '', quantity: undefined as any, rate: undefined as any }],
      taxRate: 0,
      discountType: 'percentage',
      discountValue: 0,
      shippingCost: 0,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  useEffect(() => {
    try {
      const savedInvoicesRaw = localStorage.getItem('invoices');
      if (savedInvoicesRaw) {
        const savedInvoices = JSON.parse(savedInvoicesRaw, (key, value) => {
          if ((key === 'invoiceDate' || key === 'dueDate') && value) {
            return new Date(value);
          }
          return value;
        });
        setInvoices(savedInvoices);
      }
      
      const savedCompanyInfoRaw = localStorage.getItem('companyInfo');
      const savedCompanyInfo = savedCompanyInfoRaw ? JSON.parse(savedCompanyInfoRaw) : {};

      form.reset(getNewInvoiceData(savedCompanyInfo));
    } catch (error) {
      console.error("Failed to load data from local storage:", error);
    }
  }, []); 

  const getNewInvoiceData = (companyInfo: Partial<InvoiceData['company']>): InvoiceData => {
    const initialId = crypto.randomUUID();
    const initialInvoiceNumber = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
    const initialInvoiceDate = new Date();
    const initialDueDate = new Date();
    initialDueDate.setDate(initialInvoiceDate.getDate() + 30);
    const initialFirstItemId = crypto.randomUUID();

    return {
      ...form.getValues(),
      id: initialId,
      company: {
        ...form.getValues().company,
        ...companyInfo,
      },
      customer: { name: '', email: '', address: '', phone: '' },
      invoiceNumber: initialInvoiceNumber,
      invoiceDate: initialInvoiceDate,
      dueDate: initialDueDate,
      items: [{ id: initialFirstItemId, description: '', quantity: undefined as any, rate: undefined as any }],
      taxRate: 0,
      discountType: 'percentage',
      discountValue: 0,
      shippingCost: 0,
      paymentMethod: 'bank',
      paymentDetails: '',
      notes: 'Thank you for your business!',
      paymentTerms: 'Net 30 Days',
    };
  };

  const watchedItems = form.watch("items");
  const watchedTaxRate = form.watch("taxRate");
  const watchedDiscountType = form.watch("discountType");
  const watchedDiscountValue = form.watch("discountValue");
  const watchedShippingCost = form.watch("shippingCost");
  const watchedCompany = form.watch("company");
  const watchedLogoUrl = form.watch("company.logoUrl");
  const watchedCurrency = form.watch("currency");
  const watchedPaymentMethod = form.watch("paymentMethod");
  
  const currencySymbol = getCurrencySymbol(watchedCurrency);

  useEffect(() => {
    try {
      localStorage.setItem('companyInfo', JSON.stringify(watchedCompany));
    } catch (error) {
       console.error("Failed to save company info to local storage:", error);
    }
  }, [watchedCompany]);

  const subtotal = watchedItems.reduce((sum, item) => sum + ((item.quantity || 0) * (item.rate || 0)), 0);
  
  const discountAmount = React.useMemo(() => {
    const value = watchedDiscountValue || 0;
    if (watchedDiscountType === 'fixed') {
      return value > subtotal ? subtotal : value;
    }
    if (watchedDiscountType === 'percentage') {
      return subtotal * (value / 100);
    }
    return 0;
  }, [subtotal, watchedDiscountType, watchedDiscountValue]);

  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (watchedTaxRate / 100);
  const total = taxableAmount + taxAmount + (watchedShippingCost || 0);

  const onSubmit = (data: InvoiceData) => {
    try {
      const savedInvoicesRaw = localStorage.getItem('invoices');
      const savedInvoices = savedInvoicesRaw ? JSON.parse(savedInvoicesRaw) : [];
      
      const existingInvoiceIndex = savedInvoices.findIndex((inv: InvoiceData) => inv.id === data.id);
      let updatedInvoices;
      if (existingInvoiceIndex > -1) {
        updatedInvoices = [...savedInvoices];
        updatedInvoices[existingInvoiceIndex] = data;
      } else {
        updatedInvoices = [...savedInvoices, data];
      }

      localStorage.setItem('invoices', JSON.stringify(updatedInvoices));
      onInvoiceSaved(data);
      toast({
        title: "Invoice Created",
        description: "Your invoice has been saved and is ready for preview.",
      });

      setCurrentInvoiceDataForPreview(data);
      setIsPreviewOpen(true);
      
      const savedCompanyInfoRaw = localStorage.getItem('companyInfo');
      const savedCompanyInfo = savedCompanyInfoRaw ? JSON.parse(savedCompanyInfoRaw) : {};
      form.reset(getNewInvoiceData(savedCompanyInfo));

    } catch (error) {
       console.error("Failed to save invoice to local storage:", error);
       toast({
        title: "Error",
        description: "Could not save the invoice.",
        variant: "destructive",
      });
    }
  };

  const handleAddItem = () => {
    append({ id: crypto.randomUUID(), description: '', quantity: undefined as any, rate: undefined as any });
  };
  
 const handleFile = (file: File) => {
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 2MB.",
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue("company.logoUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        handleFile(file);
    }
  };
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" onDragEnter={handleDrag}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <InvoiceSection title="From" className="lg:col-span-1">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="company.logoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Logo</FormLabel>
                     <FormDescription>Recommended size: 500x500px, max 2MB.</FormDescription>
                    <FormControl>
                      <div
                        className={cn(
                          "relative mt-2 flex justify-center rounded-lg border-2 border-dashed border-border px-6 pt-5 pb-6 transition-colors",
                          { "bg-accent": isDragging }
                        )}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                      >
                         <Input 
                          type="file" 
                          id="logo-upload" 
                          className="hidden" 
                          accept="image/png, image/jpeg, image/gif"
                          onChange={handleLogoUpload}
                          />
                        {watchedLogoUrl ? (
                          <div className="relative w-full h-32">
                             <Image src={watchedLogoUrl} alt="Company logo preview" layout="fill" objectFit="contain" className="rounded-md" />
                             <Button 
                              type="button"
                              variant="destructive" 
                              size="icon" 
                              className="absolute -top-3 -right-3 h-8 w-8 rounded-full shadow-md"
                              onClick={() => form.setValue("company.logoUrl", "")}
                            >
                              <XCircle className="h-5 w-5" />
                            </Button>
                          </div>
                        ) : (
                          <label 
                            htmlFor="logo-upload" 
                            className="w-full text-center space-y-1 cursor-pointer"
                          >
                            <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                            <div className="flex text-sm text-muted-foreground">
                              <span className="relative rounded-md font-medium text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80">
                                <span>Upload a file</span>
                              </span>
                              <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 2MB</p>
                          </label>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Separator />
               <FormField
                control={form.control}
                name="company.name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your Company Name" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company.email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@company.com" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company.address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="123 Street, City" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="company.phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="(555) 000-0000" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </InvoiceSection>
          
          <InvoiceSection title="Customer" className="lg:col-span-1">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="customer.name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Customer Name" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customer.email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="customer@example.com" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customer.address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Customer Address" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customer.phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Customer Phone" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </InvoiceSection>

          <InvoiceSection title="Invoice" className="lg:col-span-1">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="invoiceNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Invoice Number</FormLabel>
                    <FormControl>
                      <Input placeholder="INV-0001" {...field} className="font-body"/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="invoiceDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Invoice Date</FormLabel>
                    <FormControl>
                       <Input 
                        type="date"
                        value={field.value instanceof Date ? format(field.value, 'yyyy-MM-dd') : ''}
                        onChange={(e) => field.onChange(e.target.valueAsDate)}
                        className="font-body"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                     <FormControl>
                       <Input 
                        type="date"
                        value={field.value instanceof Date ? format(field.value, 'yyyy-MM-dd') : ''}
                        onChange={(e) => field.onChange(e.target.valueAsDate)}
                        className="font-body"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {currencies.map(currency => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </InvoiceSection>
        </div>
        
        <InvoiceSection 
          title="Items"
          headerActions={
            <Button type="button" onClick={handleAddItem} variant="outline" size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground font-body">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
          }
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50%] font-headline">Description</TableHead>
                <TableHead className="font-headline">Quantity</TableHead>
                <TableHead className="font-headline">Rate</TableHead>
                <TableHead className="font-headline text-right">Total</TableHead>
                <TableHead className="font-headline text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {fields.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`items.${index}.description`}
                      render={({ field }) => (
                        <FormItem>
                           <FormControl>
                            <Input placeholder="Item description" {...field} className="font-body"/>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`items.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0"
                              {...field} 
                              value={field.value ?? ''}
                              onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                              className="font-body text-right" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <FormField
                      control={form.control}
                      name={`items.${index}.rate`}
                      render={({ field }) => (
                        <FormItem>
                           <FormControl>
                            <div className="relative">
                              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">{currencySymbol}</span>
                              <Input 
                                type="number" 
                                placeholder="0.00"
                                {...field} 
                                value={field.value ?? ''}
                                onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                                className="font-body text-right pl-7" 
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TableCell>
                  <TableCell className="text-right font-body">
                    {currencySymbol}{( (watchedItems[index]?.quantity || 0) * (watchedItems[index]?.rate || 0) ).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove item">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
           {form.formState.errors.items && !form.formState.errors.items.root && form.formState.errors.items.message && (
            <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.items.message}</p>
          )}
           {form.formState.errors.items?.root && (
              <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.items.root.message}</p>
           )}
        </InvoiceSection>

        <InvoiceSection title="Payment Detail">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Select Payment Method</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => {
                        field.onChange(value);
                        form.setValue('paymentDetails', ''); 
                      }}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="bank" />
                        </FormControl>
                        <FormLabel className="font-normal">Bank details</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="paypal" />
                        </FormControl>
                        <FormLabel className="font-normal">PayPal</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="binance" />
                        </FormControl>
                        <FormLabel className="font-normal">Binance Pay</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="crypto" />
                        </FormControl>
                        <FormLabel className="font-normal">Crypto Currency</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             {watchedPaymentMethod && (
              <FormField
                control={form.control}
                name="paymentDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {
                        {
                          bank: 'Bank Account Details',
                          paypal: 'PayPal Email',
                          binance: 'Binance Pay ID',
                          crypto: 'Crypto Wallet Address',
                        }[watchedPaymentMethod]
                      }
                    </FormLabel>
                    <FormControl>
                      {watchedPaymentMethod === 'bank' ? (
                         <Textarea 
                            placeholder={paymentMethodPlaceholders[watchedPaymentMethod]} 
                            {...field} 
                            className="font-body h-24"
                        />
                      ) : (
                        <Input 
                            placeholder={paymentMethodPlaceholders[watchedPaymentMethod]} 
                            {...field} 
                            className="font-body"
                        />
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        </InvoiceSection>

        <InvoiceSection title="Terms">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormField
              control={form.control}
              name="paymentTerms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Terms</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Net 30, Payment due upon receipt" {...field} className="font-body h-24"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Thank you for your business!" {...field} className="font-body h-24"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </InvoiceSection>

        <InvoiceSection title="Summary">
          <div className="space-y-4 md:w-1/2 ml-auto">
             <div className="flex justify-between items-center">
              <Label className="font-headline text-lg">Subtotal</Label>
              <span className="font-body text-lg">{currencySymbol}{subtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between items-center">
                <Label htmlFor="discount" className="font-headline text-lg">Discount</Label>
                <div className="flex items-center w-1/2 max-w-[220px]">
                    <FormField
                    control={form.control}
                    name="discountValue"
                    render={({ field }) => (
                        <FormItem className="flex-grow">
                        <FormControl>
                            <Input
                            id="discount"
                            type="number"
                            placeholder="0"
                            {...field}
                            value={field.value ?? ''}
                            onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}
                            className="font-body text-right rounded-r-none"
                            />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="discountType"
                    render={({ field }) => (
                        <FormItem>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger className="w-[70px] rounded-l-none">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            <SelectItem value="percentage">%</SelectItem>
                            <SelectItem value="fixed">{currencySymbol}</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
            </div>
             
            {(watchedDiscountValue || 0) > 0 && (
                <div className="flex justify-between items-center">
                    <Label className="font-headline text-lg">Discount Amount</Label>
                    <span className="font-body text-lg text-destructive">-{currencySymbol}{discountAmount.toFixed(2)}</span>
                </div>
            )}
            <Separator />
            <FormField
              control={form.control}
              name="taxRate"
              render={({ field }) => (
                <FormItem className="flex justify-between items-center">
                  <FormLabel className="font-headline text-lg">Tax Rate (%)</FormLabel>
                  <div className="flex items-center w-1/3 max-w-[150px]">
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="0"
                        {...field} 
                        value={field.value ?? ''}
                        onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                        className="font-body text-right" 
                      />
                    </FormControl>
                     <FormMessage className="ml-2" />
                  </div>
                </FormItem>
              )}
            />
            <div className="flex justify-between items-center">
              <Label className="font-headline text-lg">Tax Amount</Label>
              <span className="font-body text-lg">{currencySymbol}{taxAmount.toFixed(2)}</span>
            </div>
            <FormField
              control={form.control}
              name="shippingCost"
              render={({ field }) => (
                <FormItem className="flex justify-between items-center">
                  <FormLabel className="font-headline text-lg">Shipping</FormLabel>
                   <div className="flex items-center w-1/3 max-w-[150px]">
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">{currencySymbol}</span>
                        <Input 
                          type="number" 
                          placeholder="0"
                          {...field} 
                          value={field.value ?? ''}
                          onChange={e => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))} 
                          className="font-body text-right pl-7" 
                        />
                      </div>
                    </FormControl>
                     <FormMessage className="ml-2" />
                  </div>
                </FormItem>
              )}
            />
            <Separator />
            <div className="flex justify-between items-center">
              <Label className="font-headline text-2xl text-primary">Total</Label>
              <span className="font-body text-2xl font-bold text-primary">{currencySymbol}{total.toFixed(2)}</span>
            </div>
          </div>
        </InvoiceSection>

        <div className="flex justify-end space-x-4 pt-8">
          <Button type="submit" className="font-body bg-primary hover:bg-primary/90">
            <Save className="mr-2 h-4 w-4" /> Create Invoice
          </Button>
        </div>
      </form>
      <InvoicePreviewModal 
        isOpen={isPreviewOpen} 
        onOpenChange={setIsPreviewOpen}
        invoiceData={currentInvoiceDataForPreview}
      />
    </Form>
  );
}
