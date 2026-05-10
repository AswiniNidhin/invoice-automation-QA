import  {test ,expect} from '@playwright/test';
import { InvoiceListPage } from '../pages/InvoiceListPage';

test.describe('InvoiceListPage',()=>{

let invoiceListPage:InvoiceListPage;
test.beforeEach(async ({ page }) => {
invoiceListPage = new InvoiceListPage(page);
await invoiceListPage.navigateToInvoiceListPage();

    });

    

test('Verify invoice columns', async ({page}) => {
const columns = await invoiceListPage.getTableHeaders();
//console.log(columns);
expect(columns).toEqual(expect.arrayContaining(['Invoice number', 'Customer name', 'Amount due'])); 
});

test('Verify searching by customer name narrows invoice list', async ({page}) => {
await invoiceListPage.search('Greenline Partners');
//await expect(invoiceListPage.invoiceRow).toContainText('Greenline Partners');
const rows =await invoiceListPage.invoiceRow.allTextContents();
expect(rows.every(row =>row.includes('Greenline Partners'))).toBeTruthy();
})

test('Verify searching by invoice number narrows invoice list', async ({page}) =>{
await invoiceListPage.search('INV-2026-003');
const rows=await invoiceListPage.invoiceRow.allTextContents();
expect(rows.every(row =>row.includes('INV-2026-003'))).toBeTruthy();    
})

test('Verify clearing search restores full invoice list',async ({ page }) => {
const initialRowCount =await invoiceListPage.getInvoiceRowCount();
await invoiceListPage.search('Greenline Partners');
await expect(invoiceListPage.invoiceRow).toHaveCount(1);
await invoiceListPage.clearSearch();
await expect(invoiceListPage.invoiceRow).toHaveCount(initialRowCount);

})

test('verify Changing the status filter updates the visible rows',async ({ page }) => {
await invoiceListPage.changeStatusFilter('Paid');
const statuses =await invoiceListPage.statuscell.allTextContents();
expect(statuses.every(status => status.includes('Paid') )).toBeTruthy();


})

test('verify combining search and status filter behaves correctly', async ({ page }) => {
await invoiceListPage.search('Blue Harbor Retail');
await invoiceListPage.changeStatusFilter('Paid');
const customerNames =await invoiceListPage.customerNameCells.allTextContents();
const statuses =await invoiceListPage.statuscell.allTextContents();
expect(customerNames.every(name =>name.includes('Blue Harbor Retail'))).toBeTruthy();
expect(statuses.every(status =>status.includes('Paid'))).toBeTruthy();

})
test('verify the visible invoice count matches the rows on screen.', async ({ page }) => {
const visibleInvoiceCount =await invoiceListPage.getVisibleInvoiceCount();
const actualRowCount =await invoiceListPage.getInvoiceRowCount();
expect(actualRowCount).toBe(visibleInvoiceCount);

});

test('Verify total amount at bottom matches visible invoices',async ({ page }) => {
const calculatedTotal =await invoiceListPage.calculateVisibleInvoiceTotal();
const displayedTotal =await invoiceListPage.getDisplayedTotal();
expect(calculatedTotal).toBe(displayedTotal);

});
//The row actions menu opens reliably for an invoice row.
test('Verify row actions menu opens reliably',async ({ page }) => {
await invoiceListPage.openActionsMenu();
await expect(invoiceListPage.viewInvoiceOption).toBeVisible();
await expect(invoiceListPage.payInvoiceOption).toBeVisible()
await expect(invoiceListPage.printInvoiceOption).toBeVisible();
});
//The action selected from the menu applies to the row that was clicked.

test('Verify selected action applies to correct invoice row', async ({ page }) => {
    const expectedInvoiceNumber =await invoiceListPage.getFirstInvoiceNumber();
    await invoiceListPage .openFirstRowActionsMenu();
    await invoiceListPage.clickViewInvoice();
    await expect(invoiceListPage.invoiceDetailNumber).toContainText(  expectedInvoiceNumber || '');

});

test('Verify payment dialog shows selected invoice and outstanding balance',async ({ page }) => {
//const invoiceListPage =new InvoiceListPage(page);
//await invoiceListPage.navigateToInvoiceListPage();
const expectedInvoiceNumber =await invoiceListPage.getFirstInvoiceNumber();
const expectedAmount =await invoiceListPage.getFirstInvoiceAmount();
await invoiceListPage.openPaymentDialog();
await expect(invoiceListPage .paymentInvoiceText).toContainText( expectedInvoiceNumber || '');
await expect(invoiceListPage .outstandingBalanceText).toContainText(expectedAmount || '');

});

test('Verify payment dialog only available for payable invoices',async ({ page }) => {
await invoiceListPage.changeStatusFilter('Paid');
await invoiceListPage.actionButton.first().click();
await expect(invoiceListPage.payInvoiceOption).not.toBeVisible();
});
//The payment amount field validates obvious invalid values.

test(
  'Verify payment amount field validates invalid values',async ({ page }) => {
     await invoiceListPage.openPaymentDialog();
     await invoiceListPage.paymentAmountInput.fill('100');
    await expect( invoiceListPage.paymentValidationMessage).toBeVisible();

});

//Submitting a valid payment shows a clear confirmation message.



})

