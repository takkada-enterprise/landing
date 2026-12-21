// Free GST invoice generator (/free-invoice-generator): the pure maths.
//
// Everything is computed in paise (integers) so a bill of fifty lines never
// drifts by a paisa from rounding in floating point. The route only formats
// what these functions return. Nothing here touches the network: the tool runs
// in the visitor's browser and the invoice never leaves the device.

// GST state codes, as the first two digits of a GSTIN carry them.
export const GST_STATES = [
  { code: '01', name: 'Jammu and Kashmir' },
  { code: '02', name: 'Himachal Pradesh' },
  { code: '03', name: 'Punjab' },
  { code: '04', name: 'Chandigarh' },
  { code: '05', name: 'Uttarakhand' },
  { code: '06', name: 'Haryana' },
  { code: '07', name: 'Delhi' },
  { code: '08', name: 'Rajasthan' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '10', name: 'Bihar' },
  { code: '11', name: 'Sikkim' },
  { code: '12', name: 'Arunachal Pradesh' },
  { code: '13', name: 'Nagaland' },
  { code: '14', name: 'Manipur' },
  { code: '15', name: 'Mizoram' },
  { code: '16', name: 'Tripura' },
  { code: '17', name: 'Meghalaya' },
  { code: '18', name: 'Assam' },
  { code: '19', name: 'West Bengal' },
  { code: '20', name: 'Jharkhand' },
  { code: '21', name: 'Odisha' },
  { code: '22', name: 'Chhattisgarh' },
  { code: '23', name: 'Madhya Pradesh' },
  { code: '24', name: 'Gujarat' },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu' },
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '30', name: 'Goa' },
  { code: '31', name: 'Lakshadweep' },
  { code: '32', name: 'Kerala' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '34', name: 'Puducherry' },
  { code: '35', name: 'Andaman and Nicobar Islands' },
  { code: '36', name: 'Telangana' },
  { code: '37', name: 'Andhra Pradesh' },
  { code: '38', name: 'Ladakh' },
];

export const GST_RATES = [0, 0.25, 3, 5, 12, 18, 28, 40];
export const OLD_GST_RATES = new Set([12, 28]);

export const UNITS = ['Nos', 'Pcs', 'Box', 'Kg', 'Gm', 'Ltr', 'Mtr', 'Dzn', 'Bag', 'Set'];

const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function normaliseGstin(value) {
  return String(value ?? '').toUpperCase().replace(/\s+/g, '');
}

export function isValidGstin(value) {
  return GSTIN_PATTERN.test(normaliseGstin(value));
}

// The state a GSTIN belongs to, or '' when the first two digits are not a
// known state code. Only the prefix is read, so a half-typed GSTIN still
// fills the state as soon as its first two characters are in.
export function stateCodeFromGstin(value) {
  const prefix = normaliseGstin(value).slice(0, 2);
  return GST_STATES.some((s) => s.code === prefix) ? prefix : '';
}

export function stateName(code) {
  return GST_STATES.find((s) => s.code === code)?.name ?? '';
}

// Parse a typed number. Blank, minus-only or garbage reads as 0 so a half-typed
// field never shows NaN on the invoice.
export function toNumber(value) {
  const n = Number.parseFloat(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : 0;
}

const toPaise = (rupees) => Math.round(rupees * 100);

export function computeLine(item) {
  const qty = Math.max(0, toNumber(item.qty));
  const rate = Math.max(0, toNumber(item.rate));
  const discountPct = Math.min(100, Math.max(0, toNumber(item.discount)));
  const gstRate = Math.max(0, toNumber(item.gstRate));
  const grossPaise = toPaise(qty * rate);
  const discountPaise = Math.round((grossPaise * discountPct) / 100);
  const taxablePaise = grossPaise - discountPaise;
  return { qty, rate, discountPct, gstRate, grossPaise, discountPaise, taxablePaise };
}

// Intra-state supply (seller and place of supply in the same state) splits the
// tax into CGST and SGST at half the rate each; inter-state charges IGST at the
// full rate. Each head is rounded to the paisa per line, which is how billing
// software (Tally included) prints it.
export function computeInvoice({ items, sellerState, placeOfSupply, roundOff = true }) {
  const interState = Boolean(sellerState && placeOfSupply && sellerState !== placeOfSupply);
  const lines = items.map((item) => {
    const line = computeLine(item);
    let cgstPaise = 0;
    let sgstPaise = 0;
    let igstPaise = 0;
    if (interState) {
      igstPaise = Math.round((line.taxablePaise * line.gstRate) / 100);
    } else {
      cgstPaise = Math.round((line.taxablePaise * line.gstRate) / 200);
      sgstPaise = cgstPaise;
    }
    const taxPaise = cgstPaise + sgstPaise + igstPaise;
    return { ...line, cgstPaise, sgstPaise, igstPaise, taxPaise, totalPaise: line.taxablePaise + taxPaise };
  });

  const sum = (key) => lines.reduce((acc, l) => acc + l[key], 0);
  const taxablePaise = sum('taxablePaise');
  const cgstPaise = sum('cgstPaise');
  const sgstPaise = sum('sgstPaise');
  const igstPaise = sum('igstPaise');
  const discountPaise = sum('discountPaise');
  const beforeRoundPaise = taxablePaise + cgstPaise + sgstPaise + igstPaise;
  const totalPaise = roundOff ? Math.round(beforeRoundPaise / 100) * 100 : beforeRoundPaise;

  // Tax broken up by rate, the summary block GST invoices carry under the items.
  const byRate = new Map();
  for (const l of lines) {
    if (l.taxablePaise === 0 && l.taxPaise === 0) continue;
    const row = byRate.get(l.gstRate) ?? { gstRate: l.gstRate, taxablePaise: 0, cgstPaise: 0, sgstPaise: 0, igstPaise: 0 };
    row.taxablePaise += l.taxablePaise;
    row.cgstPaise += l.cgstPaise;
    row.sgstPaise += l.sgstPaise;
    row.igstPaise += l.igstPaise;
    byRate.set(l.gstRate, row);
  }

  return {
    interState,
    lines,
    discountPaise,
    taxablePaise,
    cgstPaise,
    sgstPaise,
    igstPaise,
    taxPaise: cgstPaise + sgstPaise + igstPaise,
    roundOffPaise: totalPaise - beforeRoundPaise,
    totalPaise,
    taxSummary: [...byRate.values()].sort((a, b) => a.gstRate - b.gstRate),
  };
}

// ₹ amounts in the Indian grouping (1,23,456.78). Negative round-off keeps its sign.
export function formatPaise(paise, { symbol = true } = {}) {
  const sign = paise < 0 ? '-' : '';
  const formatted = (Math.abs(paise) / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}${symbol ? '₹' : ''}${formatted}`;
}

export function formatRate(rate) {
  return `${Number.isInteger(rate) ? rate : rate.toString()}%`;
}

export function formatRateOption(rate) {
  const base = formatRate(rate);
  return OLD_GST_RATES.has(rate) ? `${base} (old)` : base;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function belowHundred(n) {
  if (n < 20) return ONES[n];
  return [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ');
}

function belowThousand(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return [hundreds ? `${ONES[hundreds]} Hundred` : '', rest ? belowHundred(rest) : '']
    .filter(Boolean)
    .join(' ');
}

// Whole rupees in the Indian system: crore, lakh, thousand, hundred.
export function integerToIndianWords(value) {
  let n = Math.floor(Math.abs(value));
  if (n === 0) return 'Zero';
  const parts = [];
  const crore = Math.floor(n / 1e7);
  n %= 1e7;
  const lakh = Math.floor(n / 1e5);
  n %= 1e5;
  const thousand = Math.floor(n / 1e3);
  n %= 1e3;
  if (crore) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh) parts.push(`${belowHundred(lakh)} Lakh`);
  if (thousand) parts.push(`${belowHundred(thousand)} Thousand`);
  if (n) parts.push(belowThousand(n));
  return parts.join(' ');
}

export function amountInWords(paise) {
  const abs = Math.abs(Math.round(paise));
  const rupees = Math.floor(abs / 100);
  const remainder = abs % 100;
  const words = `Rupees ${integerToIndianWords(rupees)}`;
  return remainder ? `${words} and ${belowHundred(remainder)} Paise Only` : `${words} Only`;
}

export function todayIso(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  return todayIso(new Date(y, m - 1, d + days));
}

// 2026-12-22 -> 22-12-2026, the order Indian invoices print dates in.
export function formatDateIn(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

let itemSeq = 0;
export function blankItem() {
  itemSeq += 1;
  return { id: `item-${itemSeq}`, name: '', hsn: '', qty: '1', unit: 'Nos', rate: '', discount: '', gstRate: '18' };
}

// Business details are remembered in this browser only (localStorage), so the
// second invoice does not start from a blank letterhead.
export const SELLER_STORAGE_KEY = 'takkada-invoice-seller-v1';

export const BLANK_SELLER = {
  name: '',
  gstin: '',
  address: '',
  phone: '',
  email: '',
  state: '',
  bankName: '',
  accountNo: '',
  ifsc: '',
  upiId: '',
  logo: '',
};

export const BLANK_BUYER = {
  name: '',
  gstin: '',
  address: '',
  phone: '',
  state: '',
};
