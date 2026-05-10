import { Locator, Page } from "@playwright/test";
export class InvoiceDetailPage {


    page: Page;
lineItemTotals: Locator;
invoiceTotal: Locator;



constructor(page: Page){
this.page = page;
this.lineItemTotals =page.locator('tbody tr td:nth-child(5)');
this.invoiceTotal =page.locator('td.items-total-value');
}

async calculateLineItemTotal(){

    const totals =await this.lineItemTotals .allTextContents();
    let sum = 0;
    for (const total of totals){
    const cleaned =total .replace('$', '').replace(/,/g, '').trim();
    sum += Number(cleaned);
    }
    return sum;
    }

async getDisplayedInvoiceTotal(){

    const totalText =await this.invoiceTotal.textContent();
    return Number(totalText?.replace('$', '').replace(/,/g, '').trim());

}


}