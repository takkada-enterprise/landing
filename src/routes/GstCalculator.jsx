// Free GST calculator (/gst-calculator): add GST to a price or take it out.
// Motion: none. The result panel updates as you type.
import { useMemo, useState } from 'react';
import FreeToolLayout from '../components/FreeToolLayout';
import Link from '../components/SiteLink.jsx';
import { computeGst } from '../lib/calculators';
import { GST_RATES, formatPaise, formatRate, formatRateOption } from '../lib/invoiceGenerator';

export const GST_CALC_SEO = {
  title: 'GST Calculator: Add or Remove GST Online | Takkada',
  description:
    'Add GST to a price or take GST out of an inclusive price, with the CGST, SGST and IGST split at 5%, 18% or any rate. Free, no login.',
  path: '/gst-calculator',
};

const FAQS = [
  {
    q: 'How do I calculate GST on a price?',
    a: 'Multiply the price before tax by the rate. ₹1,000 at 18% is ₹180 GST, so the customer pays ₹1,180.',
  },
  {
    q: 'How do I take GST out of an inclusive price?',
    a: 'Divide by 1 plus the rate. ₹1,180 including 18% GST is ₹1,180 ÷ 1.18 = ₹1,000 before tax, and the remaining ₹180 is GST. Taking 18% off ₹1,180 directly gives the wrong answer.',
  },
  {
    q: 'When is it CGST and SGST and when is it IGST?',
    a: 'Within the same state you charge CGST and SGST, each half the rate. Across states you charge IGST at the full rate. The total tax is the same either way.',
  },
  {
    q: 'Which GST rates does this calculator cover?',
    a: 'Every slab in the list, including 0.25% and 3%, and you can type any other rate by hand.',
  },
];

const MODES = [
  { id: 'add', label: 'Add GST', hint: 'Price is before GST' },
  { id: 'remove', label: 'Remove GST', hint: 'Price already includes GST' },
];

const guide = (
  <>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">The two GST formulas</h2>
      <p>
        <strong>Adding GST:</strong> GST = price × rate ÷ 100, and the bill total is price + GST. A
        carton at <span className="tabular-nums">₹2,400</span> with 5% GST becomes{' '}
        <span className="tabular-nums">₹2,520</span>.
      </p>
      <p>
        <strong>Removing GST:</strong> price before tax = inclusive price × 100 ÷ (100 + rate). A
        retailer quoting <span className="tabular-nums">₹590</span> including 18% GST is charging{' '}
        <span className="tabular-nums">₹500</span> plus <span className="tabular-nums">₹90</span> tax.
        The common mistake is taking 18% off <span className="tabular-nums">₹590</span>, which gives{' '}
        <span className="tabular-nums">₹483.80</span> and leaves your books off by{' '}
        <span className="tabular-nums">₹16.20</span> on every such line.
      </p>
    </section>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">Skip the calculator when you bill</h2>
      <p>
        If you bill from Tally, the tax on each line is already worked out from the item&rsquo;s GST
        rate and the party&rsquo;s state. Takkada brings that same{' '}
        <Link to="/tally-on-mobile">Tally billing to your phone</Link>, so the invoice you raise at
        the shop counter carries the right CGST, SGST or IGST and saves into Tally. For a one-off
        bill, the <Link to="/free-invoice-generator">free invoice generator</Link> does the GST maths
        for you too.
      </p>
    </section>
  </>
);

export default function GstCalculator() {
  const [amount, setAmount] = useState('1000');
  const [rate, setRate] = useState('18');
  const [mode, setMode] = useState('add');
  const [interState, setInterState] = useState(false);

  const r = useMemo(() => computeGst({ amount, rate, mode, interState }), [amount, rate, mode, interState]);
  const half = Number(rate) / 2;

  return (
    <FreeToolLayout
      seo={GST_CALC_SEO}
      crumb="GST Calculator"
      appName="Takkada GST Calculator"
      overline="Free GST tool"
      title="GST Calculator"
      sub="Type a price and pick the rate. See the GST, the CGST and SGST or IGST split, and the total, whether the price is before tax or already includes it."
      chips={['No login', 'Runs in your browser']}
      ctaContext="gst-calculator"
      cta={{
        eyebrow: 'Billing from Tally?',
        heading: 'Raise the GST bill from your phone and it saves into Tally',
        body: 'Takkada is Tally on mobile. Create invoices with GST worked out per item, generate e-invoices and e-way bills, and check 20+ reports, stock and outstanding from your phone.',
      }}
      faqs={FAQS}
      guide={guide}
    >
      <div className="ett-tool-card calc-card">
        <div className="calc-inputs">
          <div className="calc-toggle" role="radiogroup" aria-label="Calculation">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                className={`calc-toggle-btn${mode === m.id ? ' is-active' : ''}`}
                onClick={() => setMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="fig-hint">{MODES.find((m) => m.id === mode).hint}</p>

          <label className="ett-field">
            <span>Amount (₹)</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              className="tabular-nums"
            />
          </label>

          <div className="ett-field">
            <span>GST rate</span>
            <div className="calc-chips">
              {GST_RATES.filter((x) => x > 0).map((x) => (
                <button
                  key={x}
                  type="button"
                  className={`calc-chip tabular-nums${Number(rate) === x ? ' is-active' : ''}`}
                  onClick={() => setRate(String(x))}
                >
                  {formatRateOption(x)}
                </button>
              ))}
            </div>
            <p className="fig-hint">
              12% and 28% slabs were phased out under GST 2.0 from 22 Sept 2025; kept for older invoices.
            </p>
            <input
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              inputMode="decimal"
              aria-label="GST rate in percent"
              className="tabular-nums"
            />
          </div>

          <label className="ett-checkbox-row">
            <input type="checkbox" checked={interState} onChange={(e) => setInterState(e.target.checked)} />
            <span>Sale to another state (IGST)</span>
          </label>
        </div>

        <div className="calc-result" aria-live="polite">
          <dl className="calc-rows tabular-nums">
            <div>
              <dt>Price before GST</dt>
              <dd>{formatPaise(r.basePaise)}</dd>
            </div>
            {interState ? (
              <div>
                <dt>IGST ({formatRate(Number(rate) || 0)})</dt>
                <dd>{formatPaise(r.igstPaise)}</dd>
              </div>
            ) : (
              <>
                <div>
                  <dt>CGST ({formatRate(half || 0)})</dt>
                  <dd>{formatPaise(r.cgstPaise)}</dd>
                </div>
                <div>
                  <dt>SGST ({formatRate(half || 0)})</dt>
                  <dd>{formatPaise(r.sgstPaise)}</dd>
                </div>
              </>
            )}
            <div>
              <dt>Total GST</dt>
              <dd>{formatPaise(r.gstPaise)}</dd>
            </div>
            <div className="calc-row-total">
              <dt>Price with GST</dt>
              <dd>{formatPaise(r.totalPaise)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </FreeToolLayout>
  );
}
