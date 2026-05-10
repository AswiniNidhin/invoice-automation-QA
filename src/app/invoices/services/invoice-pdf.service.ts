import { Injectable } from '@angular/core';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';

import { includeBugs } from '../../assessment-flags';
import { Invoice } from '../models/invoice.model';

const pdfMakeInstance = pdfMake as any;

pdfMakeInstance.vfs = pdfFonts as any;

@Injectable({
  providedIn: 'root',
})
export class InvoicePdfService {
  async createPreviewUrl(invoice: Invoice): Promise<string> {
    const documentDefinition = this.createInvoiceDocumentDefinition(invoice);
    const pdfDocument = pdfMake.createPdf(documentDefinition);
    const blob = await pdfDocument.getBlob();

    return URL.createObjectURL(blob);
  }

  private createInvoiceDocumentDefinition(invoice: Invoice): TDocumentDefinitions {
    const lineItemRows = includeBugs
      ? this.buildBlankLineItemRows(invoice.lineItems.length)
      : this.buildLineItemRows(invoice);

    return {
      pageSize: 'A4',
      pageMargins: [40, 36, 40, 44],
      ...(includeBugs
        ? {
            watermark: {
              text: 'PDF Trial has expired! Visit https://pdfco.example/purchase to renew your license',
              color: '#cbd5e1',
              opacity: 0.18,
              bold: true,
              italics: false,
            },
          }
        : {}),
      footer: (currentPage, pageCount) => ({
        margin: [40, 0, 40, 12],
        columns: [
          {
            width: '*',
            text: `Invoice: ${invoice.invoiceNumber}`,
            fontSize: 9,
            color: '#111827',
          },
          {
            width: 'auto',
            text: includeBugs ? `Page: ${currentPage} of 3` : `Page: ${currentPage} of ${pageCount}`,
            fontSize: 9,
            color: '#111827',
            alignment: 'right',
          },
        ],
      }),
      content: [
        {
          stack: [
            { text: invoice.customerName, style: 'clientName' },
            { text: this.formatAddress(invoice.billingAddress), style: 'clientAddress' },
          ],
          margin: [0, 0, 0, 28],
        },
        {
          text: 'TAX INVOICE',
          style: 'taxInvoiceTitle',
        },
        {
          margin: [0, 0, 0, 28],
          table: {
            widths: ['84%', '16%'],
            body: [
              [
                { text: includeBugs ? 'INVOCE NUMBER' : 'INVOICE NUMBER', style: 'invoiceMetaHeader' },
                { text: 'DATE', style: 'invoiceMetaHeader' },
              ],
              [
                { text: invoice.invoiceNumber, style: 'invoiceMetaValue' },
                { text: this.formatDate(invoice.issueDate), style: 'invoiceMetaValue' },
              ],
            ],
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex === 0 ? '#e5e7eb' : '#ffffff'),
            hLineColor: '#111827',
            vLineColor: '#111827',
          },
        },
        {
          columns: [
            { width: '35%', text: '' },
            {
              width: '65%',
              table: {
                widths: ['33%', '33%', '34%'],
                body: [
                  [
                    { text: 'Amount', style: 'summaryHeader' },
                    { text: 'GST', style: 'summaryHeader' },
                    { text: 'Total Amount', style: 'summaryHeader' },
                  ],
                  [
                    { text: this.formatMoney(this.calculateNetAmount(invoice.totalAmount), invoice.currency), style: 'summaryValue' },
                    { text: this.formatMoney(this.calculateGstAmount(invoice.totalAmount), invoice.currency), style: 'summaryValue' },
                    { text: this.formatMoney(invoice.totalAmount, invoice.currency), style: 'summaryValue' },
                  ],
                  [
                    { text: 'Less Amount Paid:', style: 'summaryLabel', colSpan: 2 },
                    {},
                    { text: this.formatMoney(0, invoice.currency), style: 'summaryValue' },
                  ],
                  [
                    { text: 'Invoice Balance:', style: 'summaryFooterLabel', colSpan: 2 },
                    {},
                    { text: this.formatMoney(invoice.amountDue, invoice.currency), style: 'summaryFooterValue' },
                  ],
                ],
              },
              layout: {
                fillColor: (rowIndex: number) => (rowIndex === 0 || rowIndex === 4 ? '#e5e7eb' : '#ffffff'),
                hLineColor: '#111827',
                vLineColor: '#111827',
              },
            },
          ],
          margin: [0, 118, 0, 24],
        },

        {
          columns: [
            {
              width: '62%',
              stack: [
                { text: 'PAYMENT OPTIONS', style: 'paymentTitle' },
                { text: this.buildPaymentTermsText(invoice), style: 'paymentTerms' },
                {
                  columns: [
                    { width: '*', text: '' },
                    {
                      width: 'auto',
                      table: {
                        widths: [120, 120, 120],
                        body: [
                          [
                            { text: 'Quote Reference', style: 'paymentMetaHeader' },
                            { text: 'Amount Due', style: 'paymentMetaHeader' },
                            { text: 'Due Date', style: 'paymentMetaHeader' },
                          ],
                          [
                            { text: this.buildQuoteReference(invoice), style: 'paymentMetaValue' },
                            { text: this.formatMoney(invoice.amountDue, invoice.currency), style: 'paymentMetaValue' },
                            { text: this.formatDate(invoice.dueDate), style: 'paymentMetaValue' },
                          ],
                        ],
                      },
                      layout: {
                        fillColor: (rowIndex: number) => (rowIndex === 0 ? '#e5e7eb' : '#ffffff'),
                        hLineColor: '#111827',
                        vLineColor: '#111827',
                      },
                    },
                  ],
                  margin: [0, 0, 0, 12],
                },
                {
                  columns: [
                    this.buildPaymentOptionCard(
                      'Credit/Debit Card',
                      'Phone us to pay by credit card (surcharges may apply)'
                    ),
                    this.buildPaymentOptionCard(
                      'Cheque',
                      'Post your cheque to: 1 Market Street NSW 2000'
                    ),
                  ],
                  columnGap: 10,
                },
              ],
            },
          ],
        },
        {
          columns: [
            {
              width: '38%',
              stack: [
                { text: 'Yours sincerely,', style: 'closingText' },
                { text: 'Sprint Legal', style: 'closingText', margin: [0, 0, 0, 40] },
              ],
            }
          ],
        },
        {
          pageBreak: 'before',
          text: 'Line Item Breakdown',
          style: 'pageTwoTitle',
          margin: [0, 0, 0, 12],
        },
        {
          text:
            'As part of our ongoing commitment to delivering value-driven outcomes, the charges reflected herein correspond to services rendered in alignment with the agreed scope, timelines, and performance benchmarks outlined in our prior engagement. Please refer to the detailed line items for a comprehensive breakdown of activities and associated costs.',
          fontSize: 10,
          color: '#64748b',
          italics: true,
        },

        {
          table: {
            headerRows: 1,
            widths: ['46%', '10%', '15%', '15%', '14%'],
            body: [
              [
                { text: 'Description', style: 'tableHeader' },
                { text: 'Qty', style: 'tableHeader' },
                { text: 'Unit price', style: 'tableHeader' },
                { text: 'Tax amount', style: 'tableHeader' },
                { text: 'Line total', style: 'tableHeader' },
              ],
              ...lineItemRows,
              this.buildLineItemTotalsRow(invoice),
            ],
          },
          layout: {
            fillColor: (rowIndex: number) => (rowIndex % 2 === 0 ? '#f8fafc' : '#ffffff'),
            hLineColor: '#cbd5e1',
            vLineColor: '#cbd5e1',
          },
          margin: [0, 0, 0, 8],
        },

      ],
      styles: {
        letterhead: {
          fontSize: 13,
          color: '#111827',
        },
        clientName: {
          fontSize: 13,
          color: '#111827',
        },
        clientAddress: {
          fontSize: 13,
          color: '#111827',
          lineHeight: 1.25,
        },
        taxInvoiceTitle: {
          fontSize: 22,
          bold: true,
          color: '#111827',
        },
        invoiceMetaHeader: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          margin: [0, 0, 0, 2],
        },
        invoiceMetaValue: {
          fontSize: 11,
          color: '#111827',
          margin: [0, 4, 0, 4],
        },
        summaryHeader: {
          fontSize: 12,
          bold: true,
          color: '#111827',
          alignment: 'center',
        },
        summaryValue: {
          fontSize: 12,
          color: '#111827',
          alignment: 'right',
        },
        summaryLabel: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          alignment: 'right',
        },
        summaryFooterLabel: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          alignment: 'right',
        },
        summaryFooterValue: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          alignment: 'right',
        },
        closingText: {
          fontSize: 13,
          color: '#111827',
        },
        closingName: {
          fontSize: 13,
          bold: true,
          color: '#111827',
        },
        paymentTitle: {
          fontSize: 18,
          bold: true,
          color: '#111827',
          margin: [0, 0, 0, 6],
        },
        paymentTerms: {
          fontSize: 11,
          color: '#111827',
          margin: [0, 0, 0, 12],
        },
        paymentMetaHeader: {
          fontSize: 10,
          bold: true,
          color: '#111827',
          alignment: 'center',
        },
        paymentMetaValue: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          alignment: 'center',
        },
        paymentCardTitle: {
          fontSize: 11,
          bold: true,
          color: '#111827',
          margin: [0, 0, 0, 8],
        },
        paymentCardBody: {
          fontSize: 10,
          color: '#111827',
          lineHeight: 1.25,
        },
        pageTwoTitle: {
          fontSize: 22,
          bold: true,
          color: '#334155',
        },
        tableHeader: {
          fontSize: 10,
          bold: true,
          color: '#111827',
        },
        tableSummaryLabel: {
          fontSize: 10,
          bold: true,
          color: '#111827',
        },
        tableSummaryValue: {
          fontSize: 10,
          bold: true,
          color: '#111827',
          alignment: 'right',
        },
      },
      defaultStyle: {
        fontSize: 10,
      },
    };
  }

  private buildBlankLineItemRows(lineItemCount: number): Array<Array<string>> {
    return Array.from({ length: lineItemCount }, () => ['', '', '', '', '']);
  }

  private buildLineItemRows(invoice: Invoice): Array<Array<string>> {
    return invoice.lineItems.map((lineItem) => [
      lineItem.description,
      String(lineItem.quantity),
      this.formatMoney(lineItem.unitPrice, invoice.currency),
      this.formatMoney(lineItem.taxAmount, invoice.currency),
      this.formatMoney(lineItem.total, invoice.currency),
    ]);
  }

  private buildLineItemTotalsRow(invoice: Invoice): any[] {
    return [
      { text: 'Line item totals', style: 'tableSummaryLabel', colSpan: 3 },
      {},
      {},
      { text: this.formatMoney(this.calculateLineItemTaxTotal(invoice), invoice.currency), style: 'tableSummaryValue' },
      { text: this.formatMoney(this.calculateLineItemTotal(invoice), invoice.currency), style: 'tableSummaryValue' },
    ];
  }

  private buildPaymentOptionCard(title: string, body: string): any {
    return {
      width: '*',
      table: {
        widths: ['*'],
        body: [
          [
            {
              stack: [
                { text: title, style: 'paymentCardTitle' },
                { text: body, style: 'paymentCardBody' },
              ],
              margin: [8, 8, 8, 10],
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 1,
        hLineColor: () => '#111827',
        vLineColor: () => '#111827',
      },
    };
  }

  private buildQuoteReference(invoice: Invoice): string {
    return `${invoice.invoiceNumber.replace('INV-', '')}/21-454`;
  }

  private buildPaymentTermsText(invoice: Invoice): string {
    if (includeBugs) {
      return 'Payment terms 7 days';
    }

    const paymentTermsDays = this.calculatePaymentTermsDays(invoice);
    return `Payment terms ${paymentTermsDays} days`;
  }

  private calculateNetAmount(totalAmount: number): number {
    return this.roundMoney(totalAmount / 1.1);
  }

  private calculateGstAmount(totalAmount: number): number {
    return this.roundMoney(totalAmount - this.calculateNetAmount(totalAmount));
  }

  private calculatePaymentTermsDays(invoice: Invoice): number {
    const issueDate = new Date(invoice.issueDate).getTime();
    const dueDate = new Date(invoice.dueDate).getTime();
    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    return Math.round((dueDate - issueDate) / millisecondsPerDay);
  }

  private calculateLineItemTaxTotal(invoice: Invoice): number {
    return this.roundMoney(
      invoice.lineItems.reduce((runningTotal, lineItem) => runningTotal + lineItem.taxAmount, 0)
    );
  }

  private calculateLineItemTotal(invoice: Invoice): number {
    return this.roundMoney(
      invoice.lineItems.reduce((runningTotal, lineItem) => runningTotal + lineItem.total, 0)
    );
  }

  private formatDate(value: string): string {
    if (includeBugs) {
      return new Intl.DateTimeFormat('en-AU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value));
    }

    return new Intl.DateTimeFormat('en-AU', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(value));
  }

  private formatAddress(addressLines: readonly string[]): string {
    return addressLines.join('\n');
  }

  private formatMoney(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  private roundMoney(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
