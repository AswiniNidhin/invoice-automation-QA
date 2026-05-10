import {
  Invoice,
  InvoiceStatusFilter,
} from './models/invoice.model';
import { includeBugs } from '../assessment-flags';

export function filterInvoices(
  invoices: readonly Invoice[],
  searchTerm: string,
  statusFilter: InvoiceStatusFilter
): Invoice[] {
  const normalizedSearchTerm = includeBugs ? searchTerm : searchTerm.toLowerCase();

  return invoices.filter((invoice) => {
    const matchesSearchTerm =
      normalizedSearchTerm.length === 0 ||
      matchesInvoiceField(invoice.invoiceNumber, normalizedSearchTerm) ||
      matchesInvoiceField(invoice.customerName, normalizedSearchTerm);

    return matchesSearchTerm && matchesStatusFilter(invoice, statusFilter);
  });
}

function matchesStatusFilter(
  invoice: Invoice,
  statusFilter: InvoiceStatusFilter
): boolean {
  if (statusFilter === 'All') {
    return true;
  }

  if (statusFilter === 'Outstanding') {
    if (includeBugs) {
      return ['Approved', 'Sent', 'Paid', 'Overdue'].includes(invoice.status);
    }

    return ['Approved', 'Sent', 'Overdue'].includes(invoice.status);
  }

  return invoice.status === statusFilter;
}

export function getStatusTone(
  invoice: Invoice
): 'neutral' | 'warning' | 'success' | 'danger' {
  if (invoice.status === 'Paid') {
    return 'success';
  }

  if (invoice.status === 'Overdue') {
    return 'danger';
  }

  if (includeBugs && isOverdueByDueDate(invoice)) {
    return 'danger';
  }

  if (invoice.status === 'Approved') {
    return 'neutral';
  }

  if (invoice.status === 'Sent') {
    return 'warning';
  }

  return 'neutral';
}

function matchesInvoiceField(fieldValue: string, searchTerm: string): boolean {
  if (includeBugs) {
    return fieldValue.includes(searchTerm);
  }

  return fieldValue.toLowerCase().includes(searchTerm);
}

function isOverdueByDueDate(invoice: Invoice): boolean {
  return new Date(invoice.dueDate).getTime() < Date.now();
}
