
import {Locator,Page} from "@playwright/test";

export class InvoicePdfPreviewPage {

    page: Page;
    printButton: Locator;
    pdfPreviewOverlay: Locator;
     closeButton: Locator;
     pdfPreviewDialog: Locator;

    constructor(page: Page){

        this.page = page;

        this.printButton =page.getByRole('button', { name: 'Print' } );
        this.pdfPreviewOverlay =page.locator( 'app-invoice-pdf-preview-overlay:visible');
        this.closeButton = page.getByRole('button',{ name: 'Close' });
        this.pdfPreviewDialog = page.getByRole('dialog');
    }

    async openPdfPreview(){

        await this.printButton.click();

    }
    async closePdfPreview(){

    await this.closeButton.click();

}

}