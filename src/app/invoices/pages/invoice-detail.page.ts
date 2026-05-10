import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  inject,
  signal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { includeBugs } from '../../assessment-flags';
import { InvoicePdfPreviewOverlayComponent } from '../components/invoice-pdf-preview-overlay.component';
import { Invoice } from '../models/invoice.model';
import { InvoicePdfService, InvoiceStorageService } from '../services';

@Component({
  selector: 'app-invoice-detail-page',
  standalone: true,
  imports: [CommonModule, InvoicePdfPreviewOverlayComponent, MatButtonModule, RouterLink],
  templateUrl: './invoice-detail.page.html',
  styleUrl: './invoice-detail.page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvoiceDetailPage implements OnDestroy {
  private readonly invoiceStorageService = inject(InvoiceStorageService);
  private readonly invoicePdfService = inject(InvoicePdfService);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly includeBugs = includeBugs;
  protected readonly draftItemsLoading = signal(false);
  protected readonly invoice = signal<Invoice | null>(this.loadInvoice());
  protected readonly pdfPreviewOpen = signal(false);
  protected readonly pdfPreviewTitle = signal('');
  protected readonly pdfPreviewSubtitle = signal('');
  protected readonly pdfPreviewUrl = signal<string | null>(null);

  protected backToInvoices(): void {
    void this.router.navigate(['/invoices']);
  }

  protected async printInvoice(): Promise<void> {
    const invoice = this.invoice();

    if (!invoice) {
      return;
    }

    await this.openPdfPreview(invoice);
  }

  protected formatMoney(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  protected calculateTaxSubtotal(invoice: Invoice): number {
    return invoice.lineItems.reduce((runningTotal, lineItem) => runningTotal + lineItem.taxAmount, 0);
  }

  protected calculateDisplayedGrandTotal(invoice: Invoice): number {
    if (includeBugs) {
      return this.roundMoney(invoice.totalAmount + 0.01);
    }

    return this.roundMoney(invoice.totalAmount);
  }

  protected formatDate(value: string): string {
    if (!includeBugs) {
      return new Intl.DateTimeFormat('en-AU', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value));
    }

    return new Intl.DateTimeFormat('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(value));
  }

  protected buildBillingAddressLink(_invoice: Invoice): string {
    return includeBugs ? '/address/1234' : '/invoices';
  }

  protected closePdfPreview(): void {
    this.clearPdfPreviewUrl();
    this.pdfPreviewOpen.set(false);
  }

  ngOnDestroy(): void {
    this.clearPdfPreviewUrl();
  }

  private loadInvoice(): Invoice | null {
    const invoiceId = this.route.snapshot.paramMap.get('id');

    if (!invoiceId) {
      void this.router.navigate(['/invoices']);
      return null;
    }

    const invoice = this.invoiceStorageService.getInvoiceById(invoiceId);

    if (!invoice) {
      void this.router.navigate(['/invoices']);
      return null;
    }

    if (invoice.status === 'Draft') {
      if (includeBugs) {
        this.draftItemsLoading.set(true);
      }
    }

    this.updateBrowserTitle(invoice);
    return invoice;
  }

  private updateBrowserTitle(invoice: Invoice): void {
    this.titleService.setTitle(this.buildBrokenTitle(invoice));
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

  private buildBrokenTitle(invoice: Invoice): string {
    if (includeBugs) {
      return 'Invoice [Object, Object]';
    }

    return `${invoice.invoiceNumber} - ${invoice.customerName}`;
  }

  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
