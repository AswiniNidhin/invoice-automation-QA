export type InvoiceStatus = 'Draft' | 'Approved' | 'Sent' | 'Paid' | 'Overdue';

export type InvoiceStatusFilter = InvoiceStatus | 'All' | 'Outstanding';

export type InvoiceSortField = 'invoiceNumber' | 'dueDate' | 'amountDue';

export type SortDirection = 'asc' | 'desc';

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  billingAddress: string[];
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  amountDue: number;
  totalAmount: number;
  currency: string;
  pdfUrl?: string;
  createdAt: string;
  lineItems: InvoiceLineItem[];
}

export interface InvoiceSortState {
  field: InvoiceSortField;
  direction: SortDirection;
}
