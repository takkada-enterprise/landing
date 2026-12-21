// Free business loan EMI calculator (/business-loan-emi-calculator).
// Motion: none. The split bar is a static width, not an animation.
import { useMemo, useState } from 'react';
import FreeToolLayout from '../components/FreeToolLayout';
import Link from '../components/SiteLink.jsx';
import { computeEmi } from '../lib/calculators';
import { formatPaise, toNumber } from '../lib/invoiceGenerator';

export const EMI_SEO = {
  title: 'Business Loan EMI Calculator: Monthly EMI | Takkada',
  description:
    'Work out the monthly EMI, total interest and year-wise repayment for a business loan from the amount, interest rate and tenure. Free, no login.',
  path: '/business-loan-emi-calculator',
};

const FAQS = [
  {
    q: 'How is a business loan EMI calculated?',
    a: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is the loan amount, r is the yearly rate divided by 12 and by 100, and n is the number of monthly instalments.',
  },
  {
    q: 'Why is most of my early EMI going to interest?',
    a: 'Interest is charged on the balance still owed. In the first months the balance is highest, so interest takes a bigger share of the EMI, and the principal share grows as the balance comes down.',
  },
  {
    q: 'Does this include processing fees or GST on fees?',
    a: 'No. It covers the EMI on the loan amount only. Processing fees, GST on those fees and insurance are charged separately by the lender.',
  },
  {
    q: 'Is the result the same as my bank’s?',
    a: 'It uses the standard reducing-balance method most lenders use, so it should match to within a few rupees. Your loan agreement is the final word.',
  },
];

const guide = (
  <>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">Read the EMI against your collection cycle</h2>
      <p>
        For a distributor, the EMI is paid every month but the money comes in on 30 to 90 day
        credit. A <span className="tabular-nums">₹10 lakh</span> loan at{' '}
        <span className="tabular-nums">14%</span> over 3 years is an EMI of about{' '}
        <span className="tabular-nums">₹34,178</span>. If that month&rsquo;s retailer payments slip by
        two weeks, the EMI still goes on the 5th.
      </p>
      <p>
        Before you borrow, look at how much is outstanding with your parties and how old it is.
        Takkada shows your <Link to="/tally-reports-on-mobile">Tally outstanding and 20+ reports on
        your phone</Link>, so you know what is due before the EMI date, and{' '}
        <Link to="/send-payment-reminders-automatically">automatic WhatsApp reminders</Link> go out
        to parties who are late.
      </p>
    </section>
  </>
);

export default function BusinessLoanEmiCalculator() {
  const [principal, setPrincipal] = useState('1000000');
  const [rate, setRate] = useState('14');
  const [tenure, setTenure] = useState('3');
  const [unit, setUnit] = useState('years');

  const months = unit === 'years' ? Math.round(toNumber(tenure) * 12) : Math.round(toNumber(tenure));
  const r = useMemo(() => computeEmi({ principal, annualRate: rate, months }), [principal, rate, months]);
  const principalPaise = r.totalPaise - r.totalInterestPaise;
  const principalShare = r.totalPaise > 0 ? (principalPaise / r.totalPaise) * 100 : 100;

  return (
    <FreeToolLayout
      seo={EMI_SEO}
      crumb="Business Loan EMI Calculator"
      appName="Takkada Business Loan EMI Calculator"
      overline="Free finance tool"
      title="Business Loan EMI Calculator"
      sub="Enter the loan amount, interest rate and tenure. See the monthly EMI, the total interest you pay over the loan, and how the balance comes down year by year."
      chips={['No login', 'Runs in your browser']}
      ctaContext="business-loan-emi-calculator"
      cta={{
        eyebrow: 'Know your money before the EMI date',
        heading: 'See outstanding, stock and 20+ Tally reports on your phone',
        body: 'Takkada is Tally on mobile. Check who owes you and how old it is, send automatic WhatsApp reminders, create bills, and collect by UPI, with every entry posting back into Tally.',
      }}
      faqs={FAQS}
      guide={guide}
      disclaimer="Results are estimates for planning. Your lender's schedule is final."
    >
      <div className="ett-tool-card calc-card">
        <div className="calc-inputs">
          <label className="ett-field">
            <span>Loan amount (₹)</span>
            <input value={principal} onChange={(e) => setPrincipal(e.target.value)} inputMode="numeric" className="tabular-nums" />
          </label>
          <label className="ett-field">
            <span>Interest rate (% a year)</span>
            <input value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" className="tabular-nums" />
          </label>
          <div className="ett-field">
            <span>Tenure</span>
            <div className="calc-inline">
              <input
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                inputMode="decimal"
                aria-label="Tenure"
                className="tabular-nums"
              />
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="fig-select" aria-label="Tenure unit">
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
        </div>

        <div className="calc-result" aria-live="polite">
          <p className="calc-headline-label">Monthly EMI</p>
          <p className="calc-headline tabular-nums">{formatPaise(r.emiPaise)}</p>
          <div className="calc-split" aria-hidden="true">
            <span className="calc-split-principal" style={{ width: `${principalShare}%` }} />
          </div>
          <dl className="calc-rows tabular-nums">
            <div>
              <dt><i className="calc-dot calc-dot--principal" />Principal</dt>
              <dd>{formatPaise(principalPaise)}</dd>
            </div>
            <div>
              <dt><i className="calc-dot calc-dot--interest" />Total interest</dt>
              <dd>{formatPaise(r.totalInterestPaise)}</dd>
            </div>
            <div className="calc-row-total">
              <dt>Total you pay ({months} EMIs)</dt>
              <dd>{formatPaise(r.totalPaise)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {r.schedule.length > 0 && (
        <div className="ett-tool-card calc-schedule">
          <h2 className="ett-step-title">Year-wise repayment</h2>
          <div className="ett-table-wrap">
            <table className="ett-error-table tabular-nums">
              <thead>
                <tr>
                  <th>Year</th>
                  <th className="fig-r">Principal paid</th>
                  <th className="fig-r">Interest paid</th>
                  <th className="fig-r">Balance left</th>
                </tr>
              </thead>
              <tbody>
                {r.schedule.map((row) => (
                  <tr key={row.year}>
                    <td>Year {row.year}</td>
                    <td className="fig-r">{formatPaise(row.principalPaise)}</td>
                    <td className="fig-r">{formatPaise(row.interestPaise)}</td>
                    <td className="fig-r">{formatPaise(row.balancePaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </FreeToolLayout>
  );
}
