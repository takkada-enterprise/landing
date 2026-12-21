import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

import ExcelToTally from '../ExcelToTally';
import { routeMetadata } from '../../data/siteMetadata';
import { PhoneModalProvider } from '../../context/PhoneModalContext';
import { SAMPLE_INVOICE_ROWS, TEMPLATE_COLUMNS } from '../../lib/excelToTally';

function renderExcelToTally() {
  return render(
    <MemoryRouter>
      <PhoneModalProvider>
        <ExcelToTally />
      </PhoneModalProvider>
    </MemoryRouter>
  );
}

describe('ExcelToTally route (/excel-to-tally)', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    window.clarity = vi.fn();
    URL.createObjectURL = vi.fn(() => 'blob:mock');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    delete window.XLSX;
    delete window.clarity;
  });

  it('is registered in routeMetadata and avoids eager SheetJS loading on mount', () => {
    expect(routeMetadata.some((r) => r.path === '/excel-to-tally')).toBe(true);
    renderExcelToTally();
    expect(document.querySelector('script[src*="cdn.sheetjs.com"]')).toBeNull();
  });

  it('renders required H1, H2 headings, SEO schemas, and Tally non-affiliation disclaimer', () => {
    const { container } = renderExcelToTally();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Free Excel to Tally Converter'
    );

    const h2Texts = [...container.querySelectorAll('.ett-section-heading')].map(
      (el) => el.textContent
    );
    expect(h2Texts).toEqual([
      'How to import Excel to Tally (step by step)',
      'Excel to Tally XML format explained',
      'Why use a converter instead of Excel to Tally software',
      'Common Excel to Tally import errors and fixes',
      'FAQs',
    ]);

    expect(container.textContent).toContain(
      'Takkada is not affiliated with Tally Solutions Pvt. Ltd.'
    );
    expect(document.querySelector('title')?.textContent).toBe(
      'Free Excel to Tally Converter – Import Excel to Tally XML | Takkada'
    );

    const schemas = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent)
    );
    const app = schemas.find((s) => s['@type'] === 'SoftwareApplication');
    expect(app).toBeDefined();
    expect(app.applicationCategory).toBe('BusinessApplication');
    expect(app.offers).toMatchObject({ price: '0', priceCurrency: 'INR' });

    const faq = schemas.find((s) => s['@type'] === 'FAQPage');
    expect(faq).toBeDefined();
    expect(faq.mainEntity).toHaveLength(5);
  });

  it('tracks template_downloaded and uses SheetJS on template click', async () => {
    const writeFile = vi.fn();
    window.XLSX = {
      utils: {
        aoa_to_sheet: vi.fn((aoa) => aoa),
        book_new: vi.fn(() => ({})),
        book_append_sheet: vi.fn(),
      },
      writeFile,
    };

    renderExcelToTally();
    fireEvent.click(screen.getByRole('button', { name: /Download sample Excel template/i }));

    await waitFor(() => expect(writeFile).toHaveBeenCalledTimes(1));
    expect(writeFile.mock.calls[0][1]).toBe('takkada-sales-template.xlsx');
    expect(window.clarity).toHaveBeenCalledWith('event', 'template_downloaded');
  });

  it('validates uploaded rows, tracks validation_failed, and shows error table before allowing download', async () => {
    window.XLSX = {
      read: vi.fn(() => ({ SheetNames: ['Sheet1'], Sheets: { Sheet1: {} } })),
      utils: {
        sheet_to_json: vi.fn(() => [
          TEMPLATE_COLUMNS,
          ['INV-BAD', '31-02-2026', 'Bad Buyer', '', 1000, 90, 90, 180, 0, 1500],
        ]),
      },
    };

    renderExcelToTally();
    const input = screen.getByLabelText(/Upload Excel or CSV file/i);
    const file = new File(['dummy'], 'bad.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    Object.defineProperty(file, 'arrayBuffer', {
      value: async () => new ArrayBuffer(4),
    });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /Download Tally XML/i })).toBeNull();
    expect(window.clarity).toHaveBeenCalledWith('event', 'file_uploaded');
    expect(window.clarity).toHaveBeenCalledWith('event', 'validation_failed');
    expect(screen.getByText(/Row cannot have both IGST and CGST\/SGST/i)).toBeInTheDocument();
  });

  it('generates XML on valid upload, supports party masters download, and shows post-download import steps and CTAs', async () => {
    window.XLSX = {
      read: vi.fn(() => ({ SheetNames: ['Sheet1'], Sheets: { Sheet1: {} } })),
      utils: {
        sheet_to_json: vi.fn(() => [TEMPLATE_COLUMNS, ...SAMPLE_INVOICE_ROWS]),
      },
    };

    const { container } = renderExcelToTally();
    const input = screen.getByLabelText(/Upload Excel or CSV file/i);
    const file = new File(['dummy'], 'sales.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    Object.defineProperty(file, 'arrayBuffer', {
      value: async () => new ArrayBuffer(4),
    });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByText(/3 vouchers · Total value ₹20,684\.00/i)).toBeInTheDocument()
    );

    const checkbox = screen.getByRole('checkbox', { name: /Also create party ledgers/i });
    fireEvent.click(checkbox);
    expect(screen.getByRole('button', { name: /Download Party Masters XML/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Download Tally XML/i }));
    expect(window.clarity).toHaveBeenCalledWith('event', 'xml_downloaded');

    expect(container.textContent).toContain('Alt+O > Import > Transactions');
    expect(container.textContent).toContain('Gateway of Tally > Import of Data > Vouchers');
    expect(container.textContent).toContain('Use Tally on your mobile – Download Takkada');
    expect(container.textContent).toContain('Import failed?');

    const playLink = screen.getByRole('link', { name: /Get it on Google Play/i });
    fireEvent.click(playLink);
    expect(window.clarity).toHaveBeenCalledWith('event', 'cta_download_app');

    const demoLink = screen.getByRole('link', { name: /Book a demo/i });
    fireEvent.click(demoLink);
    expect(window.clarity).toHaveBeenCalledWith('event', 'cta_book_demo');

    const waBtn = screen.getByRole('link', { name: /Chat on WhatsApp/i });
    expect(waBtn.getAttribute('href')).toContain('https://wa.me/917019152071');
    fireEvent.click(waBtn);
    expect(window.clarity).toHaveBeenCalledWith('event', 'cta_whatsapp');
  });

  it('passes raw: true to XLSX.read when uploading CSV files to prevent US MM-DD date swaps', async () => {
    const read = vi.fn(() => ({ SheetNames: ['Sheet1'], Sheets: { Sheet1: {} } }));
    window.XLSX = {
      read,
      utils: {
        sheet_to_json: vi.fn(() => [
          TEMPLATE_COLUMNS,
          ['INV-CSV-1', '01-12-2026', 'Alpha Traders', '', 1000, 90, 90, 0, 0, 1180],
        ]),
      },
    };

    renderExcelToTally();
    const input = screen.getByLabelText(/Upload Excel or CSV file/i);
    const csvFile = new File(['dummy'], 'sales.csv', { type: 'text/csv' });
    Object.defineProperty(csvFile, 'arrayBuffer', {
      value: async () => new ArrayBuffer(4),
    });

    fireEvent.change(input, { target: { files: [csvFile] } });

    await waitFor(() =>
      expect(screen.getByText(/1 voucher · Total value ₹1,180\.00/i)).toBeInTheDocument()
    );
    expect(read).toHaveBeenCalledWith(expect.any(ArrayBuffer), {
      type: 'array',
      cellDates: false,
      raw: true,
    });
  });
});
