// Pure maths for the free calculators: /gst-calculator,
// /business-loan-emi-calculator and /gst-late-fee-calculator. Rupee results
// are returned in paise (integers) so the pages only format them.

import { toNumber } from './invoiceGenerator';

// ── GST calculator ──────────────────────────────────────────────────────────
// mode 'add': the amount is before GST, GST is added on top.
// mode 'remove': the amount already includes GST, the base is backed out.
export function computeGst({ amount, rate, mode = 'add', interState = false }) {
  const amountPaise = Math.round(Math.max(0, toNumber(amount)) * 100);
  const r = Math.max(0, toNumber(rate));
  let basePaise;
  let gstPaise;
  if (mode === 'remove') {
    basePaise = Math.round((amountPaise * 100) / (100 + r));
    gstPaise = amountPaise - basePaise;
  } else {
    basePaise = amountPaise;
    gstPaise = Math.round((amountPaise * r) / 100);
  }
  // Split so CGST + SGST always add back to the GST total, whatever the paisa.
  const cgstPaise = interState ? 0 : Math.round(gstPaise / 2);
  const sgstPaise = interState ? 0 : gstPaise - cgstPaise;
  return {
    basePaise,
    gstPaise,
    cgstPaise,
    sgstPaise,
    igstPaise: interState ? gstPaise : 0,
    totalPaise: basePaise + gstPaise,
  };
}

// ── Loan EMI ────────────────────────────────────────────────────────────────
// Reducing-balance EMI: P × r × (1 + r)^n / ((1 + r)^n − 1), r monthly.
export function computeEmi({ principal, annualRate, months }) {
  const P = Math.max(0, toNumber(principal));
  const n = Math.max(0, Math.round(toNumber(months)));
  const r = Math.max(0, toNumber(annualRate)) / 12 / 100;
  if (P === 0 || n === 0) {
    return { emiPaise: 0, totalInterestPaise: 0, totalPaise: 0, schedule: [] };
  }
  const emi = r === 0 ? P / n : (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);

  // Year-wise schedule (loan years, counted from the first EMI).
  const schedule = [];
  let balance = P;
  let year = null;
  for (let m = 1; m <= n; m += 1) {
    const interest = balance * r;
    let principalPart = emi - interest;
    if (m === n) principalPart = balance; // absorb float dust in the last EMI
    balance = Math.max(0, balance - principalPart);
    const y = Math.ceil(m / 12);
    if (!year || year.year !== y) {
      year = { year: y, principal: 0, interest: 0, balance: 0 };
      schedule.push(year);
    }
    year.principal += principalPart;
    year.interest += interest;
    year.balance = balance;
  }

  const total = emi * n;
  return {
    emiPaise: Math.round(emi * 100),
    totalInterestPaise: Math.round((total - P) * 100),
    totalPaise: Math.round(total * 100),
    schedule: schedule.map((row) => ({
      year: row.year,
      principalPaise: Math.round(row.principal * 100),
      interestPaise: Math.round(row.interest * 100),
      balancePaise: Math.round(row.balance * 100),
    })),
  };
}

// ── GST late fee (GSTR-3B and GSTR-1) ───────────────────────────────────────
// Late fee per day and caps for tax periods from June 2021 onward
// (Notifications 19/2021 and 20/2021, Central Tax). Each figure is the total
// of the CGST and SGST halves, which are always equal.
export const TURNOVER_SLABS = [
  { id: 'upto-1.5', label: 'Up to ₹1.5 crore', capPaise: 2000_00 },
  { id: '1.5-5', label: '₹1.5 crore to ₹5 crore', capPaise: 5000_00 },
  { id: 'above-5', label: 'Above ₹5 crore', capPaise: 10000_00 },
];

export const NIL_RETURN = { perDayPaise: 20_00, capPaise: 500_00 };
export const NORMAL_RETURN = { perDayPaise: 50_00 };
export const LATE_INTEREST_RATE = 18; // % a year, section 50(1)

function isoToUtcDays(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

export function daysLate(dueIso, filedIso) {
  const due = isoToUtcDays(dueIso);
  const filed = isoToUtcDays(filedIso);
  if (due === null || filed === null) return 0;
  return Math.max(0, filed - due);
}

export function computeLateFee({ dueDate, filedDate, nil = false, slab = 'upto-1.5', taxPayable = 0, returnType = 'GSTR-3B' }) {
  const days = daysLate(dueDate, filedDate);
  const perDayPaise = nil ? NIL_RETURN.perDayPaise : NORMAL_RETURN.perDayPaise;
  const capPaise = nil
    ? NIL_RETURN.capPaise
    : (TURNOVER_SLABS.find((s) => s.id === slab) ?? TURNOVER_SLABS[0]).capPaise;
  const feePaise = Math.min(days * perDayPaise, capPaise);
  const capped = days * perDayPaise > capPaise;

  // Interest applies to tax paid late in cash, which happens through GSTR-3B.
  // GSTR-1 is a statement of outward supplies and carries no tax payment.
  const taxPaise = returnType === 'GSTR-3B' && !nil ? Math.round(Math.max(0, toNumber(taxPayable)) * 100) : 0;
  const interestPaise = Math.round((taxPaise * LATE_INTEREST_RATE * days) / (100 * 365));

  return {
    days,
    perDayPaise,
    capPaise,
    capped,
    feePaise,
    cgstFeePaise: feePaise / 2,
    sgstFeePaise: feePaise / 2,
    interestPaise,
    totalPaise: feePaise + interestPaise,
  };
}
