// Browser-only Excel to Tally Sales Voucher + Party Masters XML converter.
// SheetJS is loaded dynamically from cdn.sheetjs.com only when the user clicks
// upload or template download, so initial page load on mobile stays tiny.

export const SHEETJS_CDN_URL =
  'https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js';

export const TEMPLATE_COLUMNS = [
  'Invoice No',
  'Date (DD-MM-YYYY)',
  'Party Name',
  'Party GSTIN (optional)',
  'Taxable Value',
  'CGST',
  'SGST',
  'IGST',
  'Round Off',
  'Invoice Total',
];

export const SAMPLE_INVOICE_ROWS = [
  [
    'INV-2026-001',
    '01-12-2026',
    'M/s A & B Distributors',
    '27AABCU9603R1ZM',
    10000,
    900,
    900,
    0,
    0,
    11800,
  ],
  [
    'INV-2026-002',
    '02-12-2026',
    'Shree Ganesh Traders',
    '29AAACB1234F1Z5',
    5250.4,
    0,
    0,
    945,
    -0.4,
    6195,
  ],
  [
    'INV-2026-003',
    '31-12-2026',
    'Patel Provision Store',
    '',
    2400.65,
    144,
    144,
    0,
    0.35,
    2689,
  ],
];

export const DEFAULT_TALLY_SETTINGS = {
  companyName: '',
  voucherTypeName: 'Sales',
  salesLedger: 'Sales',
  cgstLedger: 'CGST',
  sgstLedger: 'SGST',
  igstLedger: 'IGST',
  roundOffLedger: 'Round Off',
};

let sheetJsLoadPromise = null;

/**
 * Lazy-load SheetJS from cdn.sheetjs.com on demand in the browser.
 * Tests can pass or pre-seed `window.XLSX` before calling upload/template helpers.
 */
export function loadSheetJS() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('SheetJS can only run in the browser.'));
  }
  if (window.XLSX) {
    return Promise.resolve(window.XLSX);
  }
  if (sheetJsLoadPromise) {
    return sheetJsLoadPromise;
  }

  sheetJsLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SHEETJS_CDN_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.XLSX), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Could not load Excel parser from CDN.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = SHEETJS_CDN_URL;
    script.async = true;
    script.onload = () => {
      if (window.XLSX) {
        resolve(window.XLSX);
      } else {
        sheetJsLoadPromise = null;
        reject(new Error('Excel parser script loaded without exposing XLSX.'));
      }
    };
    script.onerror = () => {
      sheetJsLoadPromise = null;
      reject(
        new Error(
          'Could not load the Excel parser library. Check your internet connection and try again.'
        )
      );
    };
    document.head.appendChild(script);
  });

  return sheetJsLoadPromise;
}

export function escapeXml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function isValidYmd(year, month, day) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function formatYmd(year, month, day) {
  const yyyy = String(year).padStart(4, '0');
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return {
    yyyymmdd: `${yyyy}${mm}${dd}`,
    display: `${dd}-${mm}-${yyyy}`,
  };
}

/**
 * Parse DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, Date objects, or Excel serial dates.
 */
export function parseInvoiceDate(raw) {
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return { ok: false, error: 'Missing invoice date' };
  }

  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) {
      return { ok: false, error: 'Invalid date value' };
    }
    const formatted = formatYmd(raw.getUTCFullYear(), raw.getUTCMonth() + 1, raw.getUTCDate());
    return { ok: true, ...formatted };
  }

  // Excel serial date number (1900 date system, accounting for Excel 1900 leap-year bug)
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw < 1 || raw > 2958465) {
      return { ok: false, error: `Invalid Excel serial date (${raw})` };
    }
    const utcDays = Math.floor(raw - (raw > 59 ? 25569 : 25568));
    const dt = new Date(utcDays * 86400 * 1000);
    const y = dt.getUTCFullYear();
    const m = dt.getUTCMonth() + 1;
    const d = dt.getUTCDate();
    if (!isValidYmd(y, m, d)) {
      return { ok: false, error: `Invalid Excel serial date (${raw})` };
    }
    return { ok: true, ...formatYmd(y, m, d) };
  }

  const str = String(raw).trim();

  // DD-MM-YYYY or DD/MM/YYYY
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (!isValidYmd(year, month, day)) {
      return { ok: false, error: `Invalid date "${str}" (expected DD-MM-YYYY)` };
    }
    return { ok: true, ...formatYmd(year, month, day) };
  }

  // ISO YYYY-MM-DD (common in CSV/Excel formulas)
  const ymdMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    if (!isValidYmd(year, month, day)) {
      return { ok: false, error: `Invalid date "${str}"` };
    }
    return { ok: true, ...formatYmd(year, month, day) };
  }

  return { ok: false, error: `Invalid date "${str}" (use DD-MM-YYYY)` };
}

function normalizeHeader(header) {
  return String(header ?? '')
    .toLowerCase()
    .replace(/\(optional\)/g, '')
    .replace(/\(dd-mm-yyyy\)/g, '')
    .replace(/[^a-z0-9]/g, '');
}

const HEADER_ALIASES = {
  invoiceno: 'invoiceNo',
  invoicenumber: 'invoiceNo',
  voucherno: 'invoiceNo',
  vouchernumber: 'invoiceNo',
  date: 'date',
  invoicedate: 'date',
  partyname: 'partyName',
  customername: 'partyName',
  buyername: 'partyName',
  partygstin: 'partyGstin',
  gstin: 'partyGstin',
  taxablevalue: 'taxableValue',
  taxableamount: 'taxableValue',
  taxable: 'taxableValue',
  cgst: 'cgst',
  sgst: 'sgst',
  igst: 'igst',
  roundoff: 'roundOff',
  invoicetotal: 'invoiceTotal',
  total: 'invoiceTotal',
  grandtotal: 'invoiceTotal',
};

/**
 * Convert an array-of-arrays (from SheetJS `sheet_to_json(ws, { header: 1 })`)
 * into structured row objects with 1-based Excel row numbers.
 */
export function extractRowsFromMatrix(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) {
    return { headersFound: false, missingColumns: TEMPLATE_COLUMNS, rows: [] };
  }

  const rawHeaders = matrix[0] || [];
  const colIndexByKey = {};
  rawHeaders.forEach((h, idx) => {
    const mapped = HEADER_ALIASES[normalizeHeader(h)];
    if (mapped && colIndexByKey[mapped] === undefined) {
      colIndexByKey[mapped] = idx;
    }
  });

  const requiredKeys = [
    ['invoiceNo', 'Invoice No'],
    ['date', 'Date (DD-MM-YYYY)'],
    ['partyName', 'Party Name'],
    ['taxableValue', 'Taxable Value'],
    ['invoiceTotal', 'Invoice Total'],
  ];

  const missingColumns = requiredKeys
    .filter(([key]) => colIndexByKey[key] === undefined)
    .map(([, label]) => label);

  if (missingColumns.length > 0) {
    return { headersFound: false, missingColumns, rows: [] };
  }

  const rows = [];
  for (let i = 1; i < matrix.length; i += 1) {
    const line = matrix[i] || [];
    const isEmpty = line.every((cell) => cell === null || cell === undefined || String(cell).trim() === '');
    if (isEmpty) continue;

    const getCell = (key) => {
      const idx = colIndexByKey[key];
      return idx === undefined ? '' : line[idx];
    };

    rows.push({
      rowNumber: i + 1,
      invoiceNo: getCell('invoiceNo'),
      date: getCell('date'),
      partyName: getCell('partyName'),
      partyGstin: getCell('partyGstin'),
      taxableValue: getCell('taxableValue'),
      cgst: getCell('cgst'),
      sgst: getCell('sgst'),
      igst: getCell('igst'),
      roundOff: getCell('roundOff'),
      invoiceTotal: getCell('invoiceTotal'),
    });
  }

  return { headersFound: true, missingColumns: [], rows };
}

function parseAmount(raw, defaultWhenBlank = null) {
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return defaultWhenBlank === null ? { ok: false, missing: true } : { ok: true, value: defaultWhenBlank };
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? { ok: true, value: raw } : { ok: false, invalid: true };
  }
  const cleaned = String(raw).trim().replace(/[₹,\s]/g, '');
  if (!cleaned) {
    return defaultWhenBlank === null ? { ok: false, missing: true } : { ok: true, value: defaultWhenBlank };
  }
  const num = Number(cleaned);
  return Number.isFinite(num) ? { ok: true, value: num } : { ok: false, invalid: true };
}

export function validateInvoices(rows) {
  const errors = [];
  const validRows = [];
  const seenInvoiceNos = new Map();

  for (const row of rows) {
    const rowNo = row.rowNumber;
    const invoiceNo = String(row.invoiceNo ?? '').trim();
    const partyName = String(row.partyName ?? '').trim();
    const partyGstin = String(row.partyGstin ?? '').trim().toUpperCase();
    const rowErrors = [];

    const addError = (errorType, message) => {
      rowErrors.push({
        rowNumber: rowNo,
        invoiceNo: invoiceNo || '—',
        errorType,
        message,
      });
    };

    if (!invoiceNo) {
      addError('missing_required', 'Missing Invoice No.');
    } else {
      const normalizedInv = invoiceNo.toLowerCase();
      if (seenInvoiceNos.has(normalizedInv)) {
        addError(
          'duplicate_invoice_no',
          `Duplicate Invoice No "${invoiceNo}" (already used on row ${seenInvoiceNos.get(normalizedInv)}).`
        );
      } else {
        seenInvoiceNos.set(normalizedInv, rowNo);
      }
    }
    if (!partyName) addError('missing_required', 'Missing Party Name.');

    const parsedDate = parseInvoiceDate(row.date);
    if (!parsedDate.ok) {
      const errorType =
        row.date === null || row.date === undefined || String(row.date).trim() === ''
          ? 'missing_required'
          : 'invalid_date';
      addError(errorType, parsedDate.error);
    }

    const taxable = parseAmount(row.taxableValue, null);
    const cgst = parseAmount(row.cgst, 0);
    const sgst = parseAmount(row.sgst, 0);
    const igst = parseAmount(row.igst, 0);
    const roundOff = parseAmount(row.roundOff, 0);
    const total = parseAmount(row.invoiceTotal, null);

    if (!taxable.ok) {
      addError(
        taxable.missing ? 'missing_required' : 'invalid_number',
        taxable.missing ? 'Missing Taxable Value.' : 'Taxable Value must be a valid number.'
      );
    }
    if (!total.ok) {
      addError(
        total.missing ? 'missing_required' : 'invalid_number',
        total.missing ? 'Missing Invoice Total.' : 'Invoice Total must be a valid number.'
      );
    }
    for (const [label, parsed] of [
      ['CGST', cgst],
      ['SGST', sgst],
      ['IGST', igst],
      ['Round Off', roundOff],
    ]) {
      if (!parsed.ok) {
        addError('invalid_number', `${label} must be a valid number.`);
      }
    }

    const allNumbersOk =
      taxable.ok && cgst.ok && sgst.ok && igst.ok && roundOff.ok && total.ok;

    if (allNumbersOk) {
      if (taxable.value < 0 || cgst.value < 0 || sgst.value < 0 || igst.value < 0 || total.value < 0) {
        addError('negative_amount', 'Taxable Value, tax amounts, and Invoice Total cannot be negative.');
      }

      const hasIgst = Math.abs(igst.value) > 0.0001;
      const hasCgst = Math.abs(cgst.value) > 0.0001;
      const hasSgst = Math.abs(sgst.value) > 0.0001;
      const hasCgstOrSgst = hasCgst || hasSgst;
      if (hasIgst && hasCgstOrSgst) {
        addError('mixed_gst', 'Row cannot have both IGST and CGST/SGST together.');
      } else if ((hasCgst && !hasSgst) || (hasSgst && !hasCgst)) {
        addError(
          'incomplete_cgst_sgst',
          'CGST and SGST must both be entered for intra-state GST invoices.'
        );
      } else if (hasCgst && hasSgst && Math.abs(cgst.value - sgst.value) > 0.01) {
        addError(
          'cgst_sgst_mismatch',
          `CGST (${cgst.value.toFixed(2)}) and SGST (${sgst.value.toFixed(2)}) must match on intra-state invoices.`
        );
      }

      const computedSum =
        taxable.value + cgst.value + sgst.value + igst.value + roundOff.value;
      const diff = Math.abs(computedSum - total.value);
      if (diff > 0.01) {
        addError(
          'total_mismatch',
          `Amounts do not add up: Taxable + GST + Round Off = ${computedSum.toFixed(2)}, but Invoice Total = ${total.value.toFixed(2)}.`
        );
      }
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      continue;
    }

    // Integer-cent arithmetic so every voucher nets to exact zero at 2 decimals.
    const salesCents = Math.round(taxable.value * 100);
    const cgstCents = Math.round(cgst.value * 100);
    const sgstCents = Math.round(sgst.value * 100);
    const igstCents = Math.round(igst.value * 100);
    let roundOffCents = Math.round(roundOff.value * 100);
    const totalCents = Math.round(total.value * 100);

    const centDiff = totalCents - (salesCents + cgstCents + sgstCents + igstCents + roundOffCents);
    if (centDiff !== 0) {
      roundOffCents += centDiff;
    }

    validRows.push({
      rowNumber: rowNo,
      invoiceNo,
      dateYyyymmdd: parsedDate.yyyymmdd,
      dateDisplay: parsedDate.display,
      partyName,
      partyGstin,
      salesCents,
      cgstCents,
      sgstCents,
      igstCents,
      roundOffCents,
      totalCents,
    });
  }

  return { validRows, errors };
}

function centsToAmountStr(cents) {
  return (cents / 100).toFixed(2);
}

function buildLedgerEntryXml(ledgerName, cents, isParty = false) {
  const isDeemedPositive = cents < 0 ? 'Yes' : 'No';
  const partyTag = isParty ? '\n            <ISPARTYLEDGER>Yes</ISPARTYLEDGER>' : '';
  return `          <ALLLEDGERENTRIES.LIST>
            <LEDGERNAME>${escapeXml(ledgerName)}</LEDGERNAME>
            <ISDEEMEDPOSITIVE>${isDeemedPositive}</ISDEEMEDPOSITIVE>${partyTag}
            <AMOUNT>${centsToAmountStr(cents)}</AMOUNT>
          </ALLLEDGERENTRIES.LIST>`;
}

/**
 * Generate TallyPrime / Tally.ERP 9 Sales Vouchers XML (Accounting Voucher View).
 * Negative amounts (party debit and negative round-off reductions) carry
 * ISDEEMEDPOSITIVE=Yes; positive credit entries carry ISDEEMEDPOSITIVE=No.
 * Every voucher is guaranteed to net to exactly 0.00.
 */
export function generateVouchersXml(validRows, settingsInput = {}) {
  const s = { ...DEFAULT_TALLY_SETTINGS, ...settingsInput };
  const voucherType = (s.voucherTypeName || 'Sales').trim();
  const salesLedger = (s.salesLedger || 'Sales').trim();
  const cgstLedger = (s.cgstLedger || 'CGST').trim();
  const sgstLedger = (s.sgstLedger || 'SGST').trim();
  const igstLedger = (s.igstLedger || 'IGST').trim();
  const roundOffLedger = (s.roundOffLedger || 'Round Off').trim();
  const companyName = (s.companyName || '').trim();

  const messages = validRows.map((row) => {
    const entries = [
      // Debit party account (negative amount in Tally XML)
      buildLedgerEntryXml(row.partyName, -row.totalCents, true),
    ];

    if (row.salesCents !== 0 || (row.cgstCents === 0 && row.sgstCents === 0 && row.igstCents === 0)) {
      entries.push(buildLedgerEntryXml(salesLedger, row.salesCents, false));
    }
    if (row.cgstCents !== 0) {
      entries.push(buildLedgerEntryXml(cgstLedger, row.cgstCents, false));
    }
    if (row.sgstCents !== 0) {
      entries.push(buildLedgerEntryXml(sgstLedger, row.sgstCents, false));
    }
    if (row.igstCents !== 0) {
      entries.push(buildLedgerEntryXml(igstLedger, row.igstCents, false));
    }
    if (row.roundOffCents !== 0) {
      entries.push(buildLedgerEntryXml(roundOffLedger, row.roundOffCents, false));
    }

    return `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="${escapeXml(voucherType)}" ACTION="Create" OBJVIEW="Accounting Voucher View">
            <DATE>${row.dateYyyymmdd}</DATE>
            <VOUCHERTYPENAME>${escapeXml(voucherType)}</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${escapeXml(row.invoiceNo)}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${escapeXml(row.partyName)}</PARTYLEDGERNAME>
            <PERSISTEDVIEW>Accounting Voucher View</PERSISTEDVIEW>
${entries.join('\n')}
          </VOUCHER>
        </TALLYMESSAGE>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${escapeXml(companyName)}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
${messages.join('\n')}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
`;
}

/**
 * Generate a separate Tally Masters XML creating unique Party Ledgers under Sundry Debtors.
 */
export function generatePartyMastersXml(validRows, companyNameInput = '') {
  const companyName = String(companyNameInput || '').trim();
  const uniqueParties = new Map();

  for (const row of validRows) {
    const existing = uniqueParties.get(row.partyName);
    if (!existing) {
      uniqueParties.set(row.partyName, row.partyGstin || '');
    } else if (!existing && row.partyGstin) {
      uniqueParties.set(row.partyName, row.partyGstin);
    }
  }

  const messages = [...uniqueParties.entries()].map(([partyName, gstin]) => {
    const gstBlock = gstin
      ? `\n            <GSTREGISTRATIONTYPE>Regular</GSTREGISTRATIONTYPE>\n            <PARTYGSTIN>${escapeXml(gstin)}</PARTYGSTIN>`
      : `\n            <GSTREGISTRATIONTYPE>Unregistered</GSTREGISTRATIONTYPE>`;

    return `        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <LEDGER NAME="${escapeXml(partyName)}" ACTION="Create">
            <NAME.LIST>
              <NAME>${escapeXml(partyName)}</NAME>
            </NAME.LIST>
            <PARENT>Sundry Debtors</PARENT>
            <COUNTRYOFRESIDENCE>India</COUNTRYOFRESIDENCE>${gstBlock}
          </LEDGER>
        </TALLYMESSAGE>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>All Masters</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${escapeXml(companyName)}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
${messages.join('\n')}
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>
`;
}

export function formatInrTotal(totalCents) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(totalCents / 100);
}

export function triggerTextDownload(filename, content, mimeType = 'application/xml;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
