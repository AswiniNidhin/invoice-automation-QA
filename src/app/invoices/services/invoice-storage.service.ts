import { Injectable } from '@angular/core';

import { invoiceSeedData } from '../data/invoice-seed.data';
import { Invoice } from '../models/invoice.model';

@Injectable({
  providedIn: 'root',
})
export class InvoiceStorageService {
  private readonly storageKey = 'invoice-review-portal.demo-invoices';

  getInvoices(): Invoice[] {
    const storedInvoices = this.readStoredInvoices();

    if (storedInvoices.length > 0) {
      return storedInvoices;
    }

    return this.seedDemoData();
  }

  resetDemoData(): Invoice[] {
    return this.seedDemoData();
  }

  getInvoiceById(invoiceId: string): Invoice | undefined {
    return this.getInvoices().find((invoice) => invoice.id === invoiceId);
  }

  saveInvoices(invoices: Invoice[]): Invoice[] {
    const clonedInvoices = this.cloneInvoices(invoices);

    if (this.isLocalStorageAvailable()) {
      localStorage.setItem(this.storageKey, JSON.stringify(clonedInvoices));
    }

    return clonedInvoices;
  }

  updateInvoice(updatedInvoice: Invoice): Invoice[] {
    const invoices = this.getInvoices();
    const nextInvoices = invoices.map((invoice) =>
      invoice.id === updatedInvoice.id ? updatedInvoice : invoice
    );

    return this.saveInvoices(nextInvoices);
  }

  private readStoredInvoices(): Invoice[] {
    if (!this.isLocalStorageAvailable()) {
      return this.cloneInvoices(invoiceSeedData);
    }

    const storedValue = localStorage.getItem(this.storageKey);

    if (!storedValue) {
      return [];
    }

    try {
      const parsedValue = JSON.parse(storedValue) as unknown;

      if (!Array.isArray(parsedValue)) {
        return [];
      }

      if (!this.isStoredInvoiceDatasetComplete(parsedValue)) {
        return [];
      }

      return this.cloneInvoices(parsedValue as Invoice[]);
    } catch {
      return [];
    }
  }

  private seedDemoData(): Invoice[] {
    const seededInvoices = this.cloneInvoices(invoiceSeedData);

    if (this.isLocalStorageAvailable()) {
      localStorage.removeItem(this.storageKey);
      localStorage.setItem(this.storageKey, JSON.stringify(seededInvoices));
    }

    return seededInvoices;
  }

  private cloneInvoices(invoices: readonly Invoice[]): Invoice[] {
    return invoices.map((invoice) => ({
      ...invoice,
      lineItems: invoice.lineItems.map((lineItem) => ({ ...lineItem })),
    }));
  }

  private isStoredInvoiceDatasetComplete(value: unknown[]): boolean {
    return value.every((invoice) => {
      if (!invoice || typeof invoice !== 'object') {
        return false;
      }

      const candidate = invoice as {
        billingAddress?: unknown;
        lineItems?: unknown;
        totalAmount?: unknown;
      };

      if (
        !Array.isArray(candidate.billingAddress) ||
        !candidate.billingAddress.every((line) => typeof line === 'string') ||
        !Array.isArray(candidate.lineItems) ||
        !candidate.lineItems.every((lineItem) => this.isStoredLineItemComplete(lineItem)) ||
        typeof candidate.totalAmount !== 'number'
      ) {
        return false;
      }

      const lineItemsTotal = candidate.lineItems.reduce((runningTotal, lineItem) => {
        const candidateLineItem = lineItem as { total?: unknown };
        return typeof candidateLineItem.total === 'number'
          ? runningTotal + candidateLineItem.total
          : runningTotal;
      }, 0);

      return this.roundMoney(lineItemsTotal) === this.roundMoney(candidate.totalAmount);
    });
  }

  private isLocalStorageAvailable(): boolean {
    return typeof localStorage !== 'undefined';
  }

  private isStoredLineItemComplete(value: unknown): boolean {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const candidate = value as { taxAmount?: unknown; total?: unknown };
    return typeof candidate.total === 'number' && typeof candidate.taxAmount === 'number';
  }

  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
