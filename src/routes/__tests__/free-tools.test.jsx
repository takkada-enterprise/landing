import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

import FreeInvoiceGenerator from '../FreeInvoiceGenerator';
import PurchaseOrderGenerator from '../PurchaseOrderGenerator';
import GstCalculator from '../GstCalculator';
import GstLateFeeCalculator from '../GstLateFeeCalculator';
import BusinessLoanEmiCalculator from '../BusinessLoanEmiCalculator';
import { routeMetadata } from '../../data/siteMetadata';
import { footerColumns } from '../../data/siteContent';
import { FREE_TOOLS } from '../../data/freeTools';
import { WHATSAPP_MESSAGES } from '../../lib/whatsapp';
import { PhoneModalProvider } from '../../context/PhoneModalContext';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

const renderPage = (Page) =>
  render(
    <MemoryRouter>
      <PhoneModalProvider>
        <Page />
      </PhoneModalProvider>
    </MemoryRouter>
  );

const PAGES = [
  ['/free-invoice-generator', FreeInvoiceGenerator, 'Free GST Invoice Generator'],
  ['/purchase-order-generator', PurchaseOrderGenerator, 'Free Purchase Order Generator'],
  ['/gst-calculator', GstCalculator, 'GST Calculator'],
  ['/gst-late-fee-calculator', GstLateFeeCalculator, 'GST Late Fee Calculator'],
  ['/business-loan-emi-calculator', BusinessLoanEmiCalculator, 'Business Loan EMI Calculator'],
];

describe('free tool pages', () => {
  it.each(PAGES)('%s is routed, has its own WhatsApp message and renders its H1', (path, Page, h1) => {
    expect(routeMetadata.some((r) => r.path === path)).toBe(true);
    expect(WHATSAPP_MESSAGES[path.slice(1)]).toBeTruthy();
    renderPage(Page);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(h1);
    expect(screen.getByText(/not affiliated with Tally Solutions/)).toBeInTheDocument();
  });

  it('lists every free tool, Excel to Tally included, in the footer column', () => {
    const col = footerColumns.find((c) => c.title === 'Free tools');
    expect(col.links.map((l) => `/${l.page}`)).toEqual(FREE_TOOLS.map((t) => t.path));
    expect(col.links.some((l) => l.page === 'excel-to-tally')).toBe(true);
    for (const t of FREE_TOOLS) expect(routeMetadata.some((r) => r.path === t.path)).toBe(true);
  });
});

describe('invoice generator', () => {
  it('updates the preview as you type and blocks download until it is filled', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    renderPage(FreeInvoiceGenerator);

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('your business name');
    expect(print).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Business name'), { target: { value: 'Sharma Traders' } });
    fireEvent.change(screen.getByLabelText(/^GSTIN/), { target: { value: '18AABCU9603R1ZM' } });
    fireEvent.change(screen.getByLabelText('Customer name'), { target: { value: 'Gupta Store' } });
    fireEvent.change(screen.getByLabelText(/Customer GSTIN/), { target: { value: '19AABCU9603R1ZM' } });
    fireEvent.change(screen.getByLabelText('Item name'), { target: { value: 'Biscuits' } });
    fireEvent.change(screen.getByLabelText(/^Rate/), { target: { value: '10000' } });

    const sheet = screen.getByLabelText('Tax Invoice preview');
    expect(sheet).toHaveTextContent('Sharma Traders');
    expect(sheet).toHaveTextContent('IGST');
    expect(sheet).toHaveTextContent('₹11,800.00');
    expect(sheet).toHaveTextContent('Rupees Eleven Thousand Eight Hundred Only');

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/ }));
    expect(print).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.localStorage.getItem('takkada-invoice-seller-v1')).name).toBe('Sharma Traders');
  });

  it('marks 12% and 28% as legacy slabs in GST calculator and document generators', () => {
    renderPage(GstCalculator);
    expect(screen.getByRole('button', { name: '12% (old)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '28% (old)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '40%' })).toBeInTheDocument();
    cleanup();

    renderPage(FreeInvoiceGenerator);
    expect(screen.getByRole('option', { name: '12% (old)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: '28% (old)' })).toBeInTheDocument();
  });
});
