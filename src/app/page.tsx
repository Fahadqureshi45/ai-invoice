import InvoiceForm from '@/components/invoice-form';
import { Separator } from '@/components/ui/separator';
import { FileText } from 'lucide-react';

export default function Home() {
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
      <main className="container mx-auto p-4 md:p-8">
        <InvoiceForm />
      </main>
      <footer className="py-6 px-4 md:px-8 text-center border-t mt-12">
        <p className="text-sm text-muted-foreground font-body">
          &copy; {new Date().getFullYear()} InvoiceEase. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
