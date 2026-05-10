import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'invoices',
  },
  {
    path: 'invoices',
    loadComponent: () =>
      import('./invoices/pages/invoice-list.page').then(
        (module) => module.InvoiceListPage
      ),
  },
  {
    path: 'invoices/:id',
    loadComponent: () =>
      import('./invoices/pages/invoice-detail.page').then(
        (module) => module.InvoiceDetailPage
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./not-found.page').then((module) => module.NotFoundPage),
  },
];
