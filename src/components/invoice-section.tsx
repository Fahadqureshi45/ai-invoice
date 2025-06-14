import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface InvoiceSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerActions?: ReactNode;
}

export function InvoiceSection({ title, description, children, className, headerActions }: InvoiceSectionProps) {
  return (
    <Card className={cn("shadow-lg", className)}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="font-headline text-2xl text-primary">{title}</CardTitle>
            {description && <CardDescription className="font-body">{description}</CardDescription>}
          </div>
          {headerActions && <div>{headerActions}</div>}
        </div>
      </CardHeader>
      <CardContent className="font-body">
        {children}
      </CardContent>
    </Card>
  );
}
