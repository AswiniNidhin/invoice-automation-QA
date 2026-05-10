import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';

import { includeBugs } from '../../assessment-flags';
import { InvoicePdfPreviewOverlayComponent } from '../components/invoice-pdf-preview-overlay.component';
import { filterInvoices, getStatusTone } from '../invoice-list.utils';
import {
  Invoice,
  InvoiceStatusFilter,
} from '../models/invoice.model';
import { InvoicePdfService, InvoiceStorageService } from '../services';

const STATUS_FILTERS: InvoiceStatusFilter[] = [
  'All',
  'Outstanding',
  'Draft',
  'Approved',
  'Sent',
  'Paid',
  'Overdue',
];

@Component({
  selector: 'app-invoice-list-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InvoicePdfPreviewOverlayComponent,
    MatButtonModule,
    MatMenuModule,
  ],
  templateUrl: './invoice-list.page.html',
  styleUrl: './invoice-list.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceListPage implements OnDestroy {
  private readonly invoiceStorageService = inject(InvoiceStorageService);
  private readonly invoicePdfService = inject(InvoicePdfService);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);
  protected readonly includeBugs = includeBugs;
  protected readonly statusFilters = STATUS_FILTERS;
  protected readonly invoices = signal<Invoice[]>(
    this.invoiceStorageService.getInvoices()
  );
  protected readonly searchTerm = signal('');
  protected readonly statusFilter = signal<InvoiceStatusFilter>('All');
  protected readonly paymentDialogOpen = signal(false);
  protected readonly selectedInvoiceForPayment = signal<Invoice | null>(null);
  protected readonly paymentAmount = signal('');
  protected readonly paymentError = signal('');
  protected readonly paymentConfirmationOpen = signal(false);
  protected readonly paymentConfirmation = signal<{
    invoiceNumber: string;
    customerName: string;
    amount: number;
    currency: string;
  } | null>(null);
  protected readonly pdfPreviewOpen = signal(false);
  protected readonly pdfPreviewTitle = signal('');
  protected readonly pdfPreviewSubtitle = signal('');
  protected readonly pdfPreviewUrl = signal<string | null>(null);

  constructor() {
    this.titleService.setTitle('Invoices');
    if (includeBugs) {
      this.logUnauthorizedInvoiceSnapshot();
    }
  }

  protected readonly filteredInvoices = computed(() => {
    return filterInvoices(this.invoices(), this.searchTerm(), this.statusFilter());
  });

  protected readonly invoiceCount = computed(() => this.filteredInvoices().length);
  protected readonly displayedInvoiceCount = computed(() => {
    return this.invoiceCount() + (includeBugs ? 1 : 0);
  });
  protected readonly footerTotalAmount = computed(() => {
    if (includeBugs && this.searchTerm().length > 0) {
      return 0;
    }

    return this.filteredInvoices().reduce(
      (runningTotal, invoice) => runningTotal + invoice.amountDue,
      0
    );
  });

  protected updateSearchTerm(searchTerm: string): void {
    this.searchTerm.set(searchTerm);
  }

  protected updateStatusFilter(statusFilter: string): void {
    if (this.isInvoiceStatusFilter(statusFilter)) {
      this.statusFilter.set(statusFilter);
      return;
    }

    this.statusFilter.set('All');
  }

  protected resetDemoData(): void {
    this.invoices.set(this.invoiceStorageService.resetDemoData());
  }

  protected viewInvoice(invoice: Invoice): void {
    void this.router.navigate(['/invoices', invoice.id]);
  }

  protected openPaymentDialog(invoice: Invoice): void {
    this.selectedInvoiceForPayment.set(invoice);
    this.paymentAmount.set(invoice.amountDue.toFixed(2));
    this.paymentError.set('');
    this.paymentDialogOpen.set(true);
  }

  protected closePaymentDialog(): void {
    this.paymentDialogOpen.set(false);
    this.selectedInvoiceForPayment.set(null);
    this.paymentAmount.set('');
    this.paymentError.set('');
  }

  protected submitPayment(): void {
    const invoice = this.selectedInvoiceForPayment();

    if (!invoice) {
      return;
    }

    const enteredAmount = Number.parseFloat(this.paymentAmount());

    if (Number.isNaN(enteredAmount)) {
      this.paymentError.set('Enter a valid payment amount.');
      return;
    }

    const roundedEnteredAmount = this.roundMoney(enteredAmount);
    const roundedOutstandingAmount = this.roundMoney(invoice.amountDue);

    if (includeBugs) {
      if (roundedEnteredAmount < roundedOutstandingAmount) {
        this.paymentError.set('The payment amount must match the outstanding balance.');
        return;
      }
    } else if (roundedEnteredAmount !== roundedOutstandingAmount) {
      this.paymentError.set('The payment amount must match the outstanding balance.');
      return;
    }

    this.paymentConfirmation.set({
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      amount: roundedEnteredAmount,
      currency: invoice.currency,
    });
    this.closePaymentDialog();
    this.paymentConfirmationOpen.set(true);
  }

  protected validatePaymentAmount(): void {
    const invoice = this.selectedInvoiceForPayment();

    if (!invoice) {
      return;
    }

    const enteredAmount = Number.parseFloat(this.paymentAmount());

    if (Number.isNaN(enteredAmount)) {
      return;
    }

    if (this.roundMoney(enteredAmount) < 0) {
      this.paymentError.set('Negative payment amounts are not allowed.');
      return;
    }

    if (includeBugs && this.roundMoney(enteredAmount) > this.roundMoney(invoice.amountDue)) {
      this.paymentError.set('Cannot pay more than outstnading balance');
      return;
    }

    if (!includeBugs && this.roundMoney(enteredAmount) !== this.roundMoney(invoice.amountDue)) {
      this.paymentError.set('The payment amount must match the outstanding balance.');
      return;
    }

    this.paymentError.set('');
  }

  protected async printInvoice(invoice: Invoice): Promise<void> {
    await this.openPdfPreview(invoice);
  }

  protected statusTone(invoice: Invoice): string {
    return getStatusTone(invoice);
  }

  protected canPayInvoice(invoice: Invoice): boolean {
    if (includeBugs) {
      return (invoice.status === 'Sent' || invoice.status === 'Paid') && invoice.amountDue >= 0;
    }

    return (invoice.status === 'Sent' || invoice.status === 'Overdue') && invoice.amountDue > 0;
  }

  protected isPaymentSubmitDisabled(): boolean {
    const paymentAmount = Number.parseFloat(this.paymentAmount());

    return Number.isNaN(paymentAmount) || this.roundMoney(paymentAmount) < 0;
  }

  private logUnauthorizedInvoiceSnapshot(): void {
    console.warn('TODO: Remove this before merging. IT HAS ALL RESTRICTED INVOICES!! USERS SHOULD NOT SEE THIS!! SECURITY PROBLEMS!!', {
      visibleInvoices: this.invoices(),
      restrictedInvoices: this.buildRestrictedInvoices(),
    });
  }

  protected closePaymentConfirmation(): void {
    this.paymentConfirmationOpen.set(false);
    this.paymentConfirmation.set(null);
  }

  protected closePdfPreview(): void {
    this.clearPdfPreviewUrl();
    this.pdfPreviewOpen.set(false);
  }

  ngOnDestroy(): void {
    this.clearPdfPreviewUrl();
  }

  private buildRestrictedInvoices(): Array<Pick<Invoice, 'id' | 'invoiceNumber' | 'customerName' | 'status' | 'amountDue' | 'totalAmount' | 'currency'>> {
    return [
      {
        id: 'inv-internal-001',
        invoiceNumber: 'INV-2026-900',
        customerName: 'Internal Finance Review',
        status: 'Overdue',
        amountDue: 12840.5,
        totalAmount: 12840.5,
        currency: 'AUD',
      },
      {
        id: 'inv-internal-002',
        invoiceNumber: 'INV-2026-901',
        customerName: 'Restricted Litigation Matter',
        status: 'Draft',
        amountDue: 0,
        totalAmount: 6420,
        currency: 'AUD',
      },
    ];
  }

  private isInvoiceStatusFilter(value: string): value is InvoiceStatusFilter {
    return this.statusFilters.includes(value as InvoiceStatusFilter);
  }

  private async openPdfPreview(invoice: Invoice): Promise<void> {
    this.clearPdfPreviewUrl();

    const previewUrl = await this.invoicePdfService.createPreviewUrl(invoice);

    this.pdfPreviewTitle.set(`PDF preview for ${invoice.invoiceNumber}`);
    this.pdfPreviewSubtitle.set(invoice.customerName);
    this.pdfPreviewUrl.set(previewUrl);
    this.pdfPreviewOpen.set(true);
  }

  private clearPdfPreviewUrl(): void {
    const previewUrl = this.pdfPreviewUrl();

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    this.pdfPreviewUrl.set(null);
    this.pdfPreviewTitle.set('');
    this.pdfPreviewSubtitle.set('');
  }

  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
