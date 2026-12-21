import { describe, expect, it } from 'vitest';
import {
  amountInWords,
  computeInvoice,
  formatPaise,
  isValidGstin,
  stateCodeFromGstin,
} from './invoiceGenerator';
import { computeEmi, computeGst, computeLateFee, daysLate } from './calculators';

describe('invoice maths', () => {
  const item = (over) => ({ qty: '1', rate: '0', discount: '', gstRate: '18', ...over });

  it('splits CGST and SGST within a state and IGST across states', () => {
    const intra = computeInvoice({ items: [item({ rate: '10000' })], sellerState: '18', placeOfSupply: '18' });
    expect(intra.interState).toBe(false);
    expect(intra.cgstPaise).toBe(900_00);
    expect(intra.sgstPaise).toBe(900_00);
    expect(intra.totalPaise).toBe(11800_00);

    const inter = computeInvoice({ items: [item({ rate: '10000' })], sellerState: '18', placeOfSupply: '19' });
    expect(inter.interState).toBe(true);
    expect(inter.igstPaise).toBe(1800_00);
    expect(inter.cgstPaise).toBe(0);
  });

  it('applies discount before tax and rounds the total to the rupee', () => {
    const r = computeInvoice({
      items: [item({ qty: '3', rate: '33.33', discount: '10', gstRate: '5' })],
      sellerState: '27',
      placeOfSupply: '27',
    });
    // 99.99 gross, 10.00 discount, 89.99 taxable, 2.25 + 2.25 tax, 94.49 -> 94.00
    expect(r.taxablePaise).toBe(8999);
    expect(r.totalPaise).toBe(9400);
    expect(r.roundOffPaise).toBe(-49);
  });

  it('groups tax by rate for the summary table', () => {
    const r = computeInvoice({
      items: [item({ rate: '100', gstRate: '5' }), item({ rate: '200', gstRate: '18' }), item({ rate: '50', gstRate: '5' })],
      sellerState: '18',
      placeOfSupply: '18',
    });
    expect(r.taxSummary.map((t) => [t.gstRate, t.taxablePaise])).toEqual([
      [5, 150_00],
      [18, 200_00],
    ]);
  });

  it('never shows NaN for half-typed fields', () => {
    const r = computeInvoice({ items: [item({ qty: '', rate: '-' })], sellerState: '', placeOfSupply: '' });
    expect(r.totalPaise).toBe(0);
  });

  it('writes amounts in Indian words', () => {
    expect(amountInWords(11800_00)).toBe('Rupees Eleven Thousand Eight Hundred Only');
    expect(amountInWords(1_23_45_678_50)).toBe(
      'Rupees One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight and Fifty Paise Only'
    );
    expect(amountInWords(0)).toBe('Rupees Zero Only');
  });

  it('formats in the Indian grouping', () => {
    expect(formatPaise(1_23_456_78)).toBe('₹1,23,456.78');
    expect(formatPaise(-49)).toBe('-₹0.49');
  });

  it('reads the state from a GSTIN', () => {
    expect(stateCodeFromGstin('18aabcu9603r1zm')).toBe('18');
    expect(stateCodeFromGstin('99AAAAA0000A1Z5')).toBe('');
    expect(isValidGstin('18AABCU9603R1ZM')).toBe(true);
    expect(isValidGstin('18AABCU9603R1Z')).toBe(false);
  });
});

describe('GST calculator', () => {
  it('adds GST on top', () => {
    expect(computeGst({ amount: '1000', rate: '18', mode: 'add' })).toMatchObject({
      basePaise: 1000_00,
      gstPaise: 180_00,
      cgstPaise: 90_00,
      sgstPaise: 90_00,
      totalPaise: 1180_00,
    });
  });

  it('backs GST out of an inclusive price', () => {
    expect(computeGst({ amount: '590', rate: '18', mode: 'remove', interState: true })).toMatchObject({
      basePaise: 500_00,
      igstPaise: 90_00,
      totalPaise: 590_00,
    });
  });

  it('keeps CGST + SGST equal to the GST total on an odd paisa', () => {
    const r = computeGst({ amount: '0.07', rate: '18' });
    expect(r.cgstPaise + r.sgstPaise).toBe(r.gstPaise);
  });
});

describe('EMI calculator', () => {
  it('matches the reducing-balance formula', () => {
    const r = computeEmi({ principal: '1000000', annualRate: '14', months: 36 });
    expect(Math.round(r.emiPaise / 100)).toBe(34178);
    expect(r.schedule).toHaveLength(3);
    expect(r.schedule.at(-1).balancePaise).toBe(0);
    const principalRepaid = r.schedule.reduce((s, y) => s + y.principalPaise, 0);
    expect(Math.abs(principalRepaid - 1000000_00)).toBeLessThanOrEqual(3);
  });

  it('handles a zero rate and empty input', () => {
    expect(computeEmi({ principal: '1200', annualRate: '0', months: 12 }).emiPaise).toBe(100_00);
    expect(computeEmi({ principal: '', annualRate: '10', months: 12 }).emiPaise).toBe(0);
  });
});

describe('GST late fee calculator', () => {
  it('counts days after the due date', () => {
    expect(daysLate('2026-11-20', '2026-11-20')).toBe(0);
    expect(daysLate('2026-11-20', '2026-11-30')).toBe(10);
    expect(daysLate('2026-11-20', '2026-11-01')).toBe(0);
  });

  it('charges ₹50 a day split CGST/SGST, with interest on GSTR-3B', () => {
    const r = computeLateFee({ dueDate: '2026-11-20', filedDate: '2026-11-30', slab: 'upto-1.5', taxPayable: '100000' });
    expect(r.feePaise).toBe(500_00);
    expect(r.cgstFeePaise).toBe(250_00);
    expect(r.interestPaise).toBe(49315); // 1,00,000 × 18% × 10 / 365
  });

  it('caps by turnover slab and for nil returns', () => {
    const late = { dueDate: '2026-01-20', filedDate: '2026-12-20' };
    expect(computeLateFee({ ...late, slab: 'upto-1.5' }).feePaise).toBe(2000_00);
    expect(computeLateFee({ ...late, slab: '1.5-5' }).feePaise).toBe(5000_00);
    expect(computeLateFee({ ...late, slab: 'above-5' }).feePaise).toBe(10000_00);
    expect(computeLateFee({ ...late, nil: true }).feePaise).toBe(500_00);
    expect(computeLateFee({ ...late, slab: 'above-5' }).capped).toBe(true);
  });

  it('charges no interest on GSTR-1', () => {
    const r = computeLateFee({ dueDate: '2026-11-11', filedDate: '2026-11-21', taxPayable: '100000', returnType: 'GSTR-1' });
    expect(r.interestPaise).toBe(0);
    expect(r.feePaise).toBe(500_00);
  });
});
