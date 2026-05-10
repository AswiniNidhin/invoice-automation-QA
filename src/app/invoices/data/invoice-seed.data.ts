import { Invoice, InvoiceLineItem } from '../models/invoice.model';

type InvoiceSeedInput = Omit<Invoice, 'lineItems'>;

const invoiceSeedInputs: InvoiceSeedInput[] = [
  {
    id: 'inv-001',
    invoiceNumber: 'INV-2026-001',
    customerName: 'Acme Health Group',
    billingAddress: ['12 Bridge Street', 'Sydney NSW 2000', 'Australia'],
    issueDate: '2026-04-18T12:00:00.000Z',
    dueDate: '2026-05-02T12:00:00.000Z',
    status: 'Sent',
    amountDue: 14680,
    totalAmount: 14680,
    currency: 'AUD',
    createdAt: '2026-04-18T08:20:00.000Z',
  },
  {
    id: 'inv-002',
    invoiceNumber: 'INV-2026-002',
    customerName: 'Northstar Logistics',
    billingAddress: ['88 Wharf Road', 'Docklands VIC 3008', 'Australia'],
    issueDate: '2026-04-03T12:00:00.000Z',
    dueDate: '2026-04-17T12:00:00.000Z',
    status: 'Overdue',
    amountDue: 8420.5,
    totalAmount: 8420.5,
    currency: 'AUD',
    createdAt: '2026-04-03T03:35:00.000Z',
  },
  {
    id: 'inv-003',
    invoiceNumber: 'INV-2026-003',
    customerName: 'Blue Harbor Retail',
    billingAddress: ['55 Collins Street', 'Melbourne VIC 3000', 'Australia'],
    issueDate: '2026-03-29T12:00:00.000Z',
    dueDate: '2026-04-28T12:00:00.000Z',
    status: 'Paid',
    amountDue: 0,
    totalAmount: 11975,
    currency: 'AUD',
    createdAt: '2026-03-29T21:10:00.000Z',
  },
  {
    id: 'inv-004',
    invoiceNumber: 'INV-2026-004',
    customerName: 'Willow & Finch',
    billingAddress: ['7 Queen Street', 'Brisbane QLD 4000', 'Australia'],
    issueDate: '2026-04-22T12:00:00.000Z',
    dueDate: '2026-05-07T12:00:00.000Z',
    status: 'Draft',
    amountDue: 5620,
    totalAmount: 5620,
    currency: 'AUD',
    createdAt: '2026-04-22T01:45:00.000Z',
  },
  {
    id: 'inv-005',
    invoiceNumber: 'INV-2026-005',
    customerName: 'Orion Manufacturing',
    billingAddress: ['24 Industrial Avenue', 'Parramatta NSW 2150', 'Australia'],
    issueDate: '2026-04-10T12:00:00.000Z',
    dueDate: '2026-04-24T12:00:00.000Z',
    status: 'Approved',
    amountDue: 22140,
    totalAmount: 22140,
    currency: 'AUD',
    createdAt: '2026-04-10T16:50:00.000Z',
  },
  {
    id: 'inv-006',
    invoiceNumber: 'INV-2026-006',
    customerName: 'Greenline Partners',
    billingAddress: ['101 Eagle Street', 'Brisbane QLD 4000', 'Australia'],
    issueDate: '2026-03-14T12:00:00.000Z',
    dueDate: '2026-04-11T12:00:00.000Z',
    status: 'Overdue',
    amountDue: 3185.75,
    totalAmount: 3185.75,
    currency: 'AUD',
    createdAt: '2026-03-14T11:25:00.000Z',
  },
  {
    id: 'inv-007',
    invoiceNumber: 'INV-2026-007',
    customerName: 'North Point Studios',
    billingAddress: ['400 Swanston Street', 'Melbourne VIC 3000', 'Australia'],
    issueDate: '2026-04-15T12:00:00.000Z',
    dueDate: '2026-05-15T12:00:00.000Z',
    status: 'Sent',
    amountDue: 940,
    totalAmount: 2840,
    currency: 'AUD',
    createdAt: '2026-04-15T05:05:00.000Z',
  },
  {
    id: 'inv-008',
    invoiceNumber: 'INV-2026-008',
    customerName: 'Harbourlight Consulting',
    billingAddress: ['19 Martin Place', 'Sydney NSW 2000', 'Australia'],
    issueDate: '2026-04-08T12:00:00.000Z',
    dueDate: '2026-05-08T12:00:00.000Z',
    status: 'Approved',
    amountDue: 6700,
    totalAmount: 6700,
    currency: 'AUD',
    createdAt: '2026-04-08T23:30:00.000Z',
  },
  {
    id: 'inv-009',
    invoiceNumber: 'INV-2026-009',
    customerName: 'Summit Energy Co',
    billingAddress: ['77 Queen Victoria Street', 'Melbourne VIC 3000', 'Australia'],
    issueDate: '2026-04-01T12:00:00.000Z',
    dueDate: '2026-05-01T12:00:00.000Z',
    status: 'Sent',
    amountDue: 19250,
    totalAmount: 19250,
    currency: 'AUD',
    createdAt: '2026-04-01T00:40:00.000Z',
  },
  {
    id: 'inv-010',
    invoiceNumber: 'INV-2026-010',
    customerName: 'Bayside Education',
    billingAddress: ['31 Oxford Street', 'Bondi Junction NSW 2022', 'Australia'],
    issueDate: '2026-03-27T12:00:00.000Z',
    dueDate: '2026-04-10T12:00:00.000Z',
    status: 'Paid',
    amountDue: 0,
    totalAmount: 4550,
    currency: 'AUD',
    createdAt: '2026-03-27T06:55:00.000Z',
  },
  {
    id: 'inv-011',
    invoiceNumber: 'INV-2026-011',
    customerName: 'Lighthouse Media',
    billingAddress: ['18 King William Street', 'Adelaide SA 5000', 'Australia'],
    issueDate: '2026-03-18T12:00:00.000Z',
    dueDate: '2026-04-08T12:00:00.000Z',
    status: 'Overdue',
    amountDue: 10890,
    totalAmount: 10890,
    currency: 'AUD',
    createdAt: '2026-03-18T14:05:00.000Z',
  },
  {
    id: 'inv-012',
    invoiceNumber: 'INV-2026-012',
    customerName: 'Papertrail Advisory',
    billingAddress: ['9 Flinders Lane', 'Melbourne VIC 3000', 'Australia'],
    issueDate: '2026-04-24T12:00:00.000Z',
    dueDate: '2026-05-09T12:00:00.000Z',
    status: 'Draft',
    amountDue: 3890,
    totalAmount: 3890,
    currency: 'AUD',
    createdAt: '2026-04-24T04:15:00.000Z',
  },
];

const lineItemDescriptions = [
  'Discovery and planning',
  'Implementation and delivery',
  'QA and support',
];

export const invoiceSeedData: Invoice[] = invoiceSeedInputs.map((invoice) => ({
  ...invoice,
  lineItems: buildInvoiceLineItems(invoice),
}));

function buildInvoiceLineItems(invoice: InvoiceSeedInput): InvoiceLineItem[] {
  const lineItemTotals = splitIntoLineItemTotals(invoice.totalAmount, [0.48, 0.32, 0.2]);

  return lineItemTotals.map((lineTotal, lineItemIndex) => {
    const unitPrice = roundMoney(lineTotal / 1.1);

    return {
      id: `${invoice.id}-line-${lineItemIndex + 1}`,
      description: `${lineItemDescriptions[lineItemIndex]} for ${invoice.customerName}`,
      quantity: 1,
      unitPrice,
      taxAmount: roundMoney(lineTotal - unitPrice),
      total: lineTotal,
    };
  });
}

function splitIntoLineItemTotals(totalAmount: number, ratios: number[]): number[] {
  const roundedTotals: number[] = [];
  let allocatedTotal = 0;

  for (let index = 0; index < ratios.length; index += 1) {
    const isLastItem = index === ratios.length - 1;
    const amount = isLastItem
      ? roundMoney(totalAmount - allocatedTotal)
      : roundMoney(totalAmount * ratios[index]);

    roundedTotals.push(amount);
    allocatedTotal += amount;
  }

  return roundedTotals;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
