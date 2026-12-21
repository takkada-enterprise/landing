import { describe, expect, it } from 'vitest';
import {
  escapeXml,
  extractRowsFromMatrix,
  formatInrTotal,
  generatePartyMastersXml,
  generateVouchersXml,
  parseInvoiceDate,
  SAMPLE_INVOICE_ROWS,
  TEMPLATE_COLUMNS,
  validateInvoices,
} from './excelToTally';

describe('parseInvoiceDate', () => {
  it('parses valid DD-MM-YYYY and DD/MM/YYYY strings', () => {
    expect(parseInvoiceDate('01-12-2026')).toEqual({
      ok: true,
      yyyymmdd: '20261201',
      display: '01-12-2026',
    });
    expect(parseInvoiceDate('5/2/2026')).toEqual({
      ok: true,
      yyyymmdd: '20260205',
      display: '05-02-2026',
    });
  });

  it('parses Excel serial numbers accurately', () => {
    // 46357 corresponds to 01-12-2026 in Excel 1900 date system
    expect(parseInvoiceDate(46357)).toEqual({
      ok: true,
      yyyymmdd: '20261201',
      display: '01-12-2026',
    });
  });

  it('rejects invalid calendar dates like 31-02-2026', () => {
    expect(parseInvoiceDate('31-02-2026').ok).toBe(false);
    expect(parseInvoiceDate('not-a-date').ok).toBe(false);
  });
});

describe('validateInvoices', () => {
  it('accepts valid sample rows including negative and positive round offs', () => {
    const { rows, missingColumns } = extractRowsFromMatrix([
      TEMPLATE_COLUMNS,
      ...SAMPLE_INVOICE_ROWS,
    ]);
    expect(missingColumns).toEqual([]);
    const { validRows, errors } = validateInvoices(rows);
    expect(errors).toEqual([]);
    expect(validRows).toHaveLength(3);
  });

  it('flags missing required fields, bad dates, mixed IGST+CGST/SGST, and imbalanced totals', () => {
    const { rows } = extractRowsFromMatrix([
      TEMPLATE_COLUMNS,
      ['', '31-02-2026', '', '', 1000, 90, 90, 180, 0, 1200],
    ]);
    const { validRows, errors } = validateInvoices(rows);
    expect(validRows).toHaveLength(0);
    const types = errors.map((e) => e.errorType);
    expect(types).toContain('missing_required');
    expect(types).toContain('invalid_date');
    expect(types).toContain('mixed_gst');
    expect(types).toContain('total_mismatch');
  });

  it('flags mismatched CGST/SGST, incomplete CGST/SGST, and duplicate invoice numbers', () => {
    const { rows } = extractRowsFromMatrix([
      TEMPLATE_COLUMNS,
      ['INV-1', '01-12-2026', 'Alpha Traders', '', 1000, 100, 80, 0, 0, 1180],
      ['INV-2', '01-12-2026', 'Beta Traders', '', 1000, 90, 0, 0, 0, 1090],
      ['INV-1', '02-12-2026', 'Gamma Traders', '', 1000, 90, 90, 0, 0, 1180],
    ]);
    const { validRows, errors } = validateInvoices(rows);
    expect(validRows).toHaveLength(0);
    const types = errors.map((e) => e.errorType);
    expect(types).toContain('cgst_sgst_mismatch');
    expect(types).toContain('incomplete_cgst_sgst');
    expect(types).toContain('duplicate_invoice_no');
  });

  it('permits 0.01 rounding tolerance and ensures integer-cent zero sum', () => {
    const { rows } = extractRowsFromMatrix([
      TEMPLATE_COLUMNS,
      ['INV-10', '01-12-2026', 'Alpha Traders', '', 100.004, 9.004, 9.004, 0, 0, 118.01],
    ]);
    const { validRows, errors } = validateInvoices(rows);
    expect(errors).toEqual([]);
    expect(validRows).toHaveLength(1);
    const v = validRows[0];
    expect(-v.totalCents + v.salesCents + v.cgstCents + v.sgstCents + v.igstCents + v.roundOffCents).toBe(
      0
    );
  });
});

describe('XML generation and escaping', () => {
  it('escapes XML special characters & < > " \' across party names and company names', () => {
    expect(escapeXml(`M/s A & B <"Test">'s`)).toBe(
      'M/s A &amp; B &lt;&quot;Test&quot;&gt;&apos;s'
    );
  });

  it('generates balanced Tally Vouchers XML with negative party debit and signed round-off', () => {
    const { rows } = extractRowsFromMatrix([TEMPLATE_COLUMNS, ...SAMPLE_INVOICE_ROWS]);
    const { validRows } = validateInvoices(rows);
    const xml = generateVouchersXml(validRows, {
      companyName: 'A & B Enterprises',
      voucherTypeName: 'Tax Invoice',
      salesLedger: 'GST Sales',
      cgstLedger: 'Output CGST',
      sgstLedger: 'Output SGST',
      igstLedger: 'Output IGST',
      roundOffLedger: 'Round Off',
    });

    expect(xml).toContain('<TALLYREQUEST>Import Data</TALLYREQUEST>');
    expect(xml).toContain('<REPORTNAME>Vouchers</REPORTNAME>');
    expect(xml).toContain('<SVCURRENTCOMPANY>A &amp; B Enterprises</SVCURRENTCOMPANY>');
    expect(xml).toContain('<VOUCHER VCHTYPE="Tax Invoice" ACTION="Create" OBJVIEW="Accounting Voucher View">');
    expect(xml).toContain('<PARTYLEDGERNAME>M/s A &amp; B Distributors</PARTYLEDGERNAME>');
    expect(xml).toContain('<PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>');
    expect(xml).toContain('<AMOUNT>-11800.00</AMOUNT>');
    expect(xml).toContain('<AMOUNT>10000.00</AMOUNT>');
    // Reduction round-off is negative on credit side and carries ISDEEMEDPOSITIVE=Yes
    expect(xml).toContain('<AMOUNT>-0.40</AMOUNT>');
    expect(xml).toContain(
      '<LEDGERNAME>Round Off</LEDGERNAME>\n            <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n            <AMOUNT>-0.40</AMOUNT>'
    );
    expect(xml).toContain(
      '<LEDGERNAME>Round Off</LEDGERNAME>\n            <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n            <AMOUNT>0.35</AMOUNT>'
    );
    expect(xml).toContain('<AMOUNT>-6195.00</AMOUNT>');

    // Assert every <VOUCHER> block sums to exactly zero cents
    const voucherBlocks = [...xml.matchAll(/<VOUCHER\b[\s\S]*?<\/VOUCHER>/g)];
    expect(voucherBlocks).toHaveLength(3);
    for (const [block] of voucherBlocks) {
      const amounts = [...block.matchAll(/<AMOUNT>(-?\d+\.\d{2})<\/AMOUNT>/g)].map((m) =>
        Math.round(Number(m[1]) * 100)
      );
      const sum = amounts.reduce((a, b) => a + b, 0);
      expect(sum).toBe(0);
    }
  });

  it('generates separate Sundry Debtors Masters XML with unique parties and GSTINs', () => {
    const { rows } = extractRowsFromMatrix([
      TEMPLATE_COLUMNS,
      ...SAMPLE_INVOICE_ROWS,
      ['INV-2026-004', '01-12-2026', 'M/s A & B Distributors', '27AABCU9603R1ZM', 100, 9, 9, 0, 0, 118],
    ]);
    const { validRows } = validateInvoices(rows);
    const mastersXml = generatePartyMastersXml(validRows, 'A & B Enterprises');

    expect(mastersXml).toContain('<REPORTNAME>All Masters</REPORTNAME>');
    expect(mastersXml).toContain('<PARENT>Sundry Debtors</PARENT>');
    expect(mastersXml).toContain('<LEDGER NAME="M/s A &amp; B Distributors" ACTION="Create">');
    expect(mastersXml).toContain('<PARTYGSTIN>27AABCU9603R1ZM</PARTYGSTIN>');
    // Deduplicated: 3 unique parties, not 4
    expect(mastersXml.match(/<LEDGER /g)).toHaveLength(3);
  });

  it('formats INR total summary cleanly', () => {
    expect(formatInrTotal(2068400)).toBe('₹20,684.00');
  });
});
