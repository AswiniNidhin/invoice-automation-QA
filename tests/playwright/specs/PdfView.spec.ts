
import {test,expect} from '@playwright/test';
import {InvoiceListPage} from '../pages/InvoiceListPage';
import { InvoicePdfPreviewPage } from '../pages/PdfView';


test.describe('Invoice PDF Preview',() => {
let invoiceListPage: InvoiceListPage;
let invoicePdfPreviewPage: InvoicePdfPreviewPage;

  test.beforeEach(async ({ page }) => {

    invoiceListPage =new InvoiceListPage(page);
    invoicePdfPreviewPage =new InvoicePdfPreviewPage(page);
    await invoiceListPage.navigateToInvoiceListPage();
    await invoiceListPage.openFirstRowActionsMenu();
    await invoiceListPage.clickViewInvoice();

  });

    test('Choosing Print opens the invoice PDF preview inside the app',async ({ page }) => {
    await invoicePdfPreviewPage.openPdfPreview();
    await expect(page.getByRole('dialog')).toBeVisible();
    await invoicePdfPreviewPage.closePdfPreview();

});
//The PDF preview shows the expected invoice number and customer name.
test('The PDF preview shows the expected invoice number and customer name',async ({ page }) => {
await invoiceListPage.navigateToInvoiceListPage();
const expectedInvoiceNumber =await invoiceListPage.getFirstInvoiceNumber();
const expectedCustomerName =await invoiceListPage.getFirstCustomerName();
await invoiceListPage.openFirstRowActionsMenu();
await invoiceListPage.clickViewInvoice();
await invoicePdfPreviewPage.openPdfPreview();
await expect(invoicePdfPreviewPage.pdfPreviewDialog).toContainText(expectedInvoiceNumber || '');
await expect(invoicePdfPreviewPage.pdfPreviewDialog).toContainText(expectedCustomerName || '');
await invoicePdfPreviewPage.closePdfPreview();

});


})



