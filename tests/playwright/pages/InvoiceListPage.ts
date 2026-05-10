
import { Locator, Page } from "@playwright/test";
export class InvoiceListPage {
page: Page;
 tableHeader: Locator;
 searchInput: Locator;
 invoiceRow: Locator;
 statusFilter: Locator;
 statuscell: Locator;
customerNameCells: Locator;
invoiceCountText: Locator;
amountCells: Locator;
totalAmount: Locator;
actionButton: Locator;
viewInvoiceOption: Locator;
payInvoiceOption: Locator;
printInvoiceOption: Locator;
invoiceNumberCells: Locator;
invoiceDetailNumber: Locator;
paymentDialog: Locator;
paymentInvoiceText: Locator;
outstandingBalanceText: Locator;
paymentAmountInput: Locator;
paymentValidationMessage: Locator;

constructor(page: Page){
   
    this.page = page;
    this.tableHeader = page.locator('th[scope="col"]');
    this.searchInput = page.getByPlaceholder('Search invoice number or customer name');
    this.invoiceRow = page.locator('tbody tr');
    this.statusFilter = page.locator('select.field-control');
    this.statuscell = page.locator('tbody tr td:nth-child(5)');
    this.customerNameCells = page.locator('tbody tr td:nth-child(2)');    
    this.invoiceCountText = page.locator('p.results-summary');
    this.amountCells =page.locator('tbody tr td:nth-child(6)');
    this.totalAmount = page.locator('td.table-footer__value');
    this.actionButton = page.getByRole('button', { name: 'Actions' });
    this.viewInvoiceOption = page.getByRole('menuitem', { name: 'View Invoice' });
    this.payInvoiceOption = page.getByRole('menuitem', { name: 'Pay Invoice' });
    this.printInvoiceOption = page.getByRole('menuitem', { name: 'Print Invoice' });
    this.invoiceNumberCells = page.locator('tbody tr td:nth-child(1)');
    this.invoiceDetailNumber = page.locator('h1');
    this.paymentDialog = page.getByRole('dialog');
    this.paymentInvoiceText =page.locator('p.payment-dialog__summary').first();
    this.outstandingBalanceText = page.locator('p.payment-dialog__summary').nth(1);
    this.paymentAmountInput =page.getByRole('spinbutton');
    this.paymentValidationMessage =page.getByText('The payment amount must match the outstanding balance.');


}
async navigateToInvoiceListPage(){
await this.page.goto('http://localhost:4200/invoices');
 await this.page.waitForSelector(
          'th[scope="col"]'
        );
}
async getTableHeaders(){
    return await this.tableHeader.allTextContents();
} 


async search(value: string){
    await this.searchInput.fill(value);
    await this.page.waitForTimeout(500); // Wait for the search results to update   
}



async clearSearch(){
    await this.searchInput.clear();

}  

async getInvoiceRows(){
    return await this.invoiceRow.allTextContents(); 
} 

async getInvoiceRowCount(){

    return await this.invoiceRow.count();

}

async changeStatusFilter(status: string){
 await this.statusFilter.selectOption(status);
}

async getVisibleInvoiceCount(){

    const text =await this.invoiceCountText.textContent();
    return Number(text?.match(/\d+/)?.[0] );

}

async getDisplayedTotal(){

    const totalText =
      await this.totalAmount
        .textContent();

    return Number(
      totalText
        ?.replace('A$', '')
        .replace(/,/g, '')
        .trim()
    );

}

async calculateVisibleInvoiceTotal(){

    const amounts =await this.amountCells.allTextContents();
    let total = 0;
    for (const amount of amounts){
        const cleanedAmount =amount.replace('A$', '') .replace(/,/g, '').trim();
        total += Number(cleanedAmount);

    }

    return total;

}

async openActionsMenu(){

    await this.actionButton.first().click();

}
async getFirstInvoiceNumber(){

    return await this.invoiceNumberCells.first().textContent();

}
async getFirstCustomerName(){

    return await this.customerNameCells
      .first()
      .textContent();

}
async openFirstRowActionsMenu(){

    await this.actionButton.first().click();

}
async clickViewInvoice(){

    await this.viewInvoiceOption.click();

}

async getFirstInvoiceAmount(){

    return await this.amountCells.first().textContent();

}

async openPaymentDialog(){

    await this.actionButton.first().click();
    await this.payInvoiceOption.click();


}}