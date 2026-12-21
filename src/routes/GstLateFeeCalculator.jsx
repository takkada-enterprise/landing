// Free GST late fee calculator (/gst-late-fee-calculator): late fee and
// interest on a late GSTR-3B or GSTR-1. Motion: none.
import { useMemo, useState } from 'react';
import FreeToolLayout from '../components/FreeToolLayout';
import Link from '../components/SiteLink.jsx';
import { LATE_INTEREST_RATE, TURNOVER_SLABS, computeLateFee } from '../lib/calculators';
import { formatPaise, todayIso } from '../lib/invoiceGenerator';

export const LATE_FEE_SEO = {
  title: 'GST Late Fee Calculator for GSTR-3B and GSTR-1 | Takkada',
  description:
    'Work out the late fee and 18% interest on a late GSTR-3B or GSTR-1 from the due date, filing date and your turnover. Free, no login.',
  path: '/gst-late-fee-calculator',
};

const FAQS = [
  {
    q: 'What is the late fee for filing GSTR-3B late?',
    a: '₹50 a day (₹25 CGST + ₹25 SGST), or ₹20 a day (₹10 + ₹10) for a nil return. It stops at a cap set by your turnover: ₹500 for a nil return, ₹2,000 up to ₹1.5 crore, ₹5,000 from ₹1.5 crore to ₹5 crore, and ₹10,000 above ₹5 crore.',
  },
  {
    q: 'Is the late fee for GSTR-1 the same?',
    a: 'Yes. GSTR-1 carries the same per-day fee and the same caps. It has no interest, because no tax is paid with GSTR-1.',
  },
  {
    q: 'How is interest on late GST worked out?',
    a: '18% a year on the tax you pay in cash, for each day after the due date until you pay. ₹1,00,000 paid 10 days late is about ₹493 in interest.',
  },
  {
    q: 'Can the late fee be paid from input tax credit?',
    a: 'No. Late fee and interest are paid in cash from the electronic cash ledger, not from input tax credit.',
  },
  {
    q: 'Which turnover slab do I pick?',
    a: 'Your aggregate turnover in the previous financial year, across all GSTINs on the same PAN.',
  },
];

function defaultDueDate() {
  // GSTR-3B for a monthly filer is due on the 20th of the following month.
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), 20);
  if (due > now) due.setMonth(due.getMonth() - 1);
  return todayIso(due);
}

const guide = (
  <>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">How the GST late fee adds up</h2>
      <p>
        The fee runs from the day after the due date to the day you file, at{' '}
        <span className="tabular-nums">₹50</span> a day (<span className="tabular-nums">₹20</span>{' '}
        for a nil return), split equally between CGST and SGST. It stops growing once it hits the
        cap for your turnover. These rates apply to tax periods from June 2021 onward.
      </p>
      <div className="ett-table-wrap">
        <table className="ett-error-table tabular-nums">
          <thead>
            <tr>
              <th>Return and turnover</th>
              <th className="fig-r">Per day</th>
              <th className="fig-r">Maximum</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nil return</td>
              <td className="fig-r">₹20</td>
              <td className="fig-r">₹500</td>
            </tr>
            {TURNOVER_SLABS.map((s) => (
              <tr key={s.id}>
                <td>{s.label}</td>
                <td className="fig-r">₹50</td>
                <td className="fig-r">{formatPaise(s.capPaise).replace('.00', '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Interest is separate. On GSTR-3B, tax paid in cash after the due date carries{' '}
        <span className="tabular-nums">{LATE_INTEREST_RATE}%</span> a year for each day of delay.
        The late fee is the same whatever you owe, but interest grows with the tax amount, so on a
        large liability interest can cost more than the fee.
      </p>
    </section>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">Why returns get filed late</h2>
      <p>
        For most distributors it is not the portal. It is the sales and purchase entries that were
        still on paper on the 18th. When bills are made on the phone and saved into Tally the same
        day, the books are ready before the due date. Takkada puts{' '}
        <Link to="/tally-on-mobile">Tally on your phone</Link> so invoices, purchase bills and{' '}
        <Link to="/e-invoice-from-phone">e-invoices</Link> are entered as they happen.
      </p>
    </section>
  </>
);

export default function GstLateFeeCalculator() {
  const [returnType, setReturnType] = useState('GSTR-3B');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [filedDate, setFiledDate] = useState(() => todayIso());
  const [nil, setNil] = useState(false);
  const [slab, setSlab] = useState('upto-1.5');
  const [tax, setTax] = useState('');

  const r = useMemo(
    () => computeLateFee({ dueDate, filedDate, nil, slab, taxPayable: tax, returnType }),
    [dueDate, filedDate, nil, slab, tax, returnType]
  );
  const showInterest = returnType === 'GSTR-3B' && !nil;

  return (
    <FreeToolLayout
      seo={LATE_FEE_SEO}
      crumb="GST Late Fee Calculator"
      appName="Takkada GST Late Fee Calculator"
      overline="Free GST tool"
      title="GST Late Fee Calculator"
      sub="Pick the return, the due date and the date you filed. See the late fee in CGST and SGST, the cap for your turnover, and the interest on tax paid late."
      chips={['No login', 'Runs in your browser']}
      ctaContext="gst-late-fee-calculator"
      cta={{
        eyebrow: 'Books ready before the 20th',
        heading: 'Enter bills on your phone the day they happen',
        body: 'Takkada is Tally on mobile. Create sales and purchase entries from your phone, generate e-invoices and e-way bills, and check 20+ reports, with every entry posting back into Tally.',
      }}
      faqs={FAQS}
      guide={guide}
      disclaimer="An estimate under the current notifications. The GST portal's computation is final."
    >
      <div className="ett-tool-card calc-card">
        <div className="calc-inputs">
          <div className="calc-toggle" role="radiogroup" aria-label="Return">
            {['GSTR-3B', 'GSTR-1'].map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={returnType === t}
                className={`calc-toggle-btn${returnType === t ? ' is-active' : ''}`}
                onClick={() => setReturnType(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="calc-inline calc-inline--even">
            <label className="ett-field">
              <span>Due date</span>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
            <label className="ett-field">
              <span>Filed on</span>
              <input type="date" value={filedDate} onChange={(e) => setFiledDate(e.target.value)} />
            </label>
          </div>
          <label className="ett-checkbox-row">
            <input type="checkbox" checked={nil} onChange={(e) => setNil(e.target.checked)} />
            <span>Nil return (no sales and no tax for the period)</span>
          </label>
          {!nil && (
            <label className="ett-field">
              <span>Last year&rsquo;s turnover</span>
              <select value={slab} onChange={(e) => setSlab(e.target.value)} className="fig-select">
                {TURNOVER_SLABS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {showInterest && (
            <label className="ett-field">
              <span>Tax paid in cash (₹, optional)</span>
              <input value={tax} onChange={(e) => setTax(e.target.value)} inputMode="decimal" className="tabular-nums" />
            </label>
          )}
        </div>

        <div className="calc-result" aria-live="polite">
          <p className="calc-headline-label">Total to pay</p>
          <p className="calc-headline tabular-nums">{formatPaise(r.totalPaise)}</p>
          <p className="fig-hint tabular-nums">
            {r.days === 0
              ? 'Filed on or before the due date. No late fee.'
              : `${r.days} day${r.days === 1 ? '' : 's'} late${r.capped ? ', capped at the maximum' : ''}.`}
          </p>
          <dl className="calc-rows tabular-nums">
            <div>
              <dt>Late fee CGST</dt>
              <dd>{formatPaise(r.cgstFeePaise)}</dd>
            </div>
            <div>
              <dt>Late fee SGST</dt>
              <dd>{formatPaise(r.sgstFeePaise)}</dd>
            </div>
            <div>
              <dt>Late fee total</dt>
              <dd>{formatPaise(r.feePaise)}</dd>
            </div>
            {showInterest && (
              <div>
                <dt>Interest at {LATE_INTEREST_RATE}%</dt>
                <dd>{formatPaise(r.interestPaise)}</dd>
              </div>
            )}
            <div className="calc-row-total">
              <dt>Total</dt>
              <dd>{formatPaise(r.totalPaise)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </FreeToolLayout>
  );
}
