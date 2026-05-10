
import  {test ,expect} from '@playwright/test';
import { InvoiceListPage } from '../pages/InvoiceListPage';
import { InvoiceDetailPage } from '../pages/InvoiceDetails';
test.describe('InvoiceListPage',()=>{

let invoiceListPage:InvoiceListPage;
let invoiceDetailPage:InvoiceDetailPage;

test.beforeEach(async ({ page }) => {
invoiceListPage =new InvoiceListPage(page);
invoiceDetailPage =new InvoiceDetailPage(page);
await invoiceListPage.navigateToInvoiceListPage();

      }
    );

//Opening an invoice from the list lands on the correct detail page

test('Opening an invoice from the list lands on the correct detail page',async ({ page }) => {
    const expectedInvoiceNumber =await invoiceListPage.getFirstInvoiceNumber();
    await invoiceListPage.openFirstRowActionsMenu();
    await invoiceListPage.clickViewInvoice();
    await expect(invoiceListPage.invoiceDetailNumber).toContainText(expectedInvoiceNumber || '');

});
//The invoice detail page shows the correct invoice number and customer name.
test('The invoice detail page shows the correct invoice number and customer name',async ({ page }) => {
    const expectedInvoiceNumber =await invoiceListPage.getFirstInvoiceNumber();
    const expectedCustomerName =await invoiceListPage.getFirstCustomerName();
    await invoiceListPage.openFirstRowActionsMenu();
    await invoiceListPage.clickViewInvoice();
    await expect(invoiceListPage .invoiceDetailNumber).toContainText(expectedInvoiceNumber || '' );
    await expect(invoiceListPage.invoiceDetailNumber ).toContainText(expectedCustomerName || '');

});

//The invoice totals shown on the page match the line items.
test('The invoice totals shown on the page match the line items',async ({ page }) => {
await invoiceListPage.navigateToInvoiceListPage();
await invoiceListPage.openFirstRowActionsMenu();
await invoiceListPage.clickViewInvoice();
const calculatedTotal =await invoiceDetailPage.calculateLineItemTotal();
const displayedTotal =await invoiceDetailPage.getDisplayedInvoiceTotal();
expect(calculatedTotal).toBe(displayedTotal);
});


})


