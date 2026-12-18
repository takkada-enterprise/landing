import { useState } from 'react';
import Link from '../components/SiteLink.jsx';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  MonitorCheck,
  RefreshCw,
  Shield,
  ShieldCheck,
  BadgeCheck,
  Database,
  ChartColumnIncreasing,
  ReceiptText,
  MapPinned,
  PackageCheck,
  BadgePercent,
  ArrowLeftRight,
  LayoutGrid,
} from 'lucide-react';
import WhatsAppCTA from '../components/WhatsAppCTA';
import CalendarCTA from '../components/CalendarCTA';
import DemoTryCTA from '../components/DemoTryCTA';
import { WhatsAppIcon } from '../components/WhatsAppCTA';
import FAQItem from '../components/FAQItem';
import PlayablePhone from '../components/PlayablePhone';
import VideoTestimonials from '../components/VideoTestimonials';
import InlineDemoForm from '../components/InlineDemoForm';
import FeaturesCatalog from '../components/FeaturesCatalog';
import Seo from '../components/Seo';
import { useScrollReveal } from '../hooks/useScrollFx';
import { softwareApplicationSchema, faqPageSchema, videoObjectSchema } from '../data/schema';
import { JOBS, HERO_HOME, jobHref } from '../data/heroHotspots';
import {
  appLinks,
  pricing,
  planPricing,
  planPriceRange,
  formatInr,
  heroContent,
  tallyTrust,
  homeFaqItems,
  testimonials,
  writtenTestimonials,
  trustSection,
  proofStrip,
  homeFeatures,
} from '../data/siteContent';

const tallyIconMap = {
  refresh: RefreshCw,
  shield: Shield,
  monitor: MonitorCheck,
};

const featureIconMap = {
  reports: ChartColumnIncreasing,
  invoice: ReceiptText,
  reminders: WhatsAppIcon,
  salesman: MapPinned,
  delivery: PackageCheck,
  selling: BadgePercent,
  reconcile: ArrowLeftRight,
};

const trustIconMap = {
  database: Database,
  shield: ShieldCheck,
  badge: BadgeCheck,
  monitor: MonitorCheck,
};

// SEO defaults for the home route. Exposed as props so a sibling route can
// reuse this exact page body under a different canonical URL (e.g. the
// exact-match /tally-on-mobile landing) without forking the markup. One body,
// many entry points, no drift.
const HOME_SEO = {
  title: 'Takkada | Mobile Tally App for Indian Distributors',
  // The price range is derived from pricing.plans — this description ships in
  // the prerendered meta tag, so a typed figure here would be drift the page
  // itself can't see.
  // Opens on the same entity sentence as the About page lead, so search and
  // AI summaries read one definition of what Takkada is. The snippet's range
  // stops at Copilot and leaves Enterprise out (operator call, 2026-10-21);
  // the pricing section still shows the full ladder.
  description: `Takkada is Tally on mobile. Bill with e-invoice, see 20+ reports, manage stock, orders and salesmen from your phone. ${planPriceRange()}/year.`,
  path: '/',
};

function Home({ seo = HOME_SEO }) {
  const [faqIndex, setFaqIndex] = useState(-1);
  // Which plan column the narrow-viewport table shows; it opens on the
  // highlighted plan. Desktop ignores it.
  const [activePlan, setActivePlan] = useState(
    Math.max(0, pricing.plans.findIndex((p) => p.highlighted))
  );
  useScrollReveal();

  return (
    <div className="home-v3">
      <Seo
        title={seo.title}
        description={seo.description}
        path={seo.path}
        schemas={[softwareApplicationSchema(), faqPageSchema(homeFaqItems), ...videoObjectSchema()]}
      />

      {/* ── Hero: the real home screen in the middle, static copy on the left
             and direct feature-page links on every marked tile and job. ── */}
      <section className="hv3-hero" id="product">
        <div className="hv3-hero-grid">
          <div className="hv3-hero-copy">
            <span className="hv3-hero-overline">{heroContent.overline}</span>
            <h1 className="hero-title">{HERO_HOME.headline}</h1>
            <p className="hero-subtitle">
              <strong className="hv3-hero-tap">
                <span className="hv3-hero-tap-dot" aria-hidden="true" />
                {HERO_HOME.tap}
              </strong>
            </p>
            <p className="hv3-hero-tagline">{HERO_HOME.tagline}</p>
            <div className="hv3-hero-cta">
              <DemoTryCTA context="home-hero" />
            </div>
            <p className="hv3-hero-promise">{heroContent.promise}</p>
          </div>
          <PlayablePhone />
          <nav className="hv3-hero-jobs" aria-label="Go to a feature">
            {JOBS.map((j) => (
              <Link key={j.label} to={jobHref(j)} className="hv3-job">
                {j.label}<small>{j.hint}</small>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* ── Written customer letters, right under the hero ── */}
      {writtenTestimonials.length > 0 && (
        <section className="hv3-letters" aria-label="From a customer">
          <div className="container">
            {writtenTestimonials.map((l) => (
              <figure key={l.id} className="hv3-letter">
                <img className="hv3-letter-logo" src={l.logo} alt={`${l.company} logo`} decoding="async" width="72" height="72" />
                <div>
                  <blockquote className="hv3-letter-quote">&ldquo;{l.quote}&rdquo;</blockquote>
                  <figcaption className="hv3-letter-by">
                    <strong>{l.name}</strong>, {l.company}
                    <span>{l.detail}{l.source ? ` \u00B7 ${l.source}` : ''}</span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ── Seven features in plain words (trial, 2026-10-31). Replaces the
             "Follow one invoice" scroll story on the homepage only; the hub
             and feature pages still read src/data/journey.js. ── */}
      <section className="hv3-features" id="digital-collection" aria-labelledby="hv3-features-title">
        <div className="container">
          <div className="hv3-features-head reveal">
            <h2 className="section-title" id="hv3-features-title">{homeFeatures.heading}</h2>
          </div>
          <div className="hv3-features-grid" id="features">
            {homeFeatures.items.map((item, i) => {
              const Icon = featureIconMap[item.icon] || ReceiptText;
              return (
                <article
                  key={item.title}
                  className="hv3-feature reveal"
                  // Cards in a row enter left then right, so the eye reads them
                  // in order (see the motion inventory in src/home.css).
                  style={{ '--delay': `${(i % 2) * 90}ms` }}
                >
                  <div className="hv3-feature-top">
                    <span className={`hv3-feature-icon hv3-feature-icon--${item.icon}`} aria-hidden="true">
                      <Icon size={26} strokeWidth={2} />
                      {item.icon === 'reminders' && <span className="hv3-feature-icon-dot" />}
                    </span>
                    <span className="hv3-feature-tag tabular-nums">
                      {String(i + 1).padStart(2, '0')} / {item.tag}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className="hv3-feature-line">{item.line}</p>
                  <ul>
                    {item.points.map((point, p) => (
                      <li key={point} style={{ '--point': p }}>
                        <span className="hv3-feature-check" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="hv3-feature-actions">
                    {/* Books the demo in place: number in, saved, confirmed on
                        the card. The context names the card for Clarity. */}
                    <InlineDemoForm context={`home-feature-${item.icon}`} />
                    <Link to={item.href} className="hv3-feature-link">
                      See how it works <ArrowRight size={15} aria-hidden="true" className="hv3-arrow" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="hv3-features-more reveal">
            <p>{homeFeatures.more.text}</p>
            <Link to={homeFeatures.more.href} className="hv3-features-more-link">
              <LayoutGrid size={17} aria-hidden="true" />
              {homeFeatures.more.linkLabel}
              <ArrowRight size={16} aria-hidden="true" className="hv3-arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Compressed Tally trust band ── */}
      <section className="hv3-tally" id="tally">
        <div className="container">
          <div className="reveal">
            <span className="section-label">{tallyTrust.overline}</span>
            <h2 className="hv3-tally-title">{tallyTrust.heading}</h2>
            <p className="hv3-tally-sub">{tallyTrust.subtitle}</p>
          </div>
          <div className="hv3-tally-points reveal">
            {tallyTrust.points.map((point) => {
              const Icon = tallyIconMap[point.icon] || RefreshCw;
              return (
                <div key={point.title} className="hv3-tally-point">
                  <Icon size={22} />
                  <h3>{point.title}</h3>
                  <p>{point.description}</p>
                </div>
              );
            })}
          </div>
          <div className="hv3-tally-download reveal">
            <a href={appLinks.tallyConnector} className="cta-btn cta-btn--outline-light" download>
              <Download size={16} /> Download Tally Connector
            </a>
            <p className="hv3-tally-download-note">
              {tallyTrust.downloadNote}{' '}
              <Link to="/excel-to-tally" className="hv3-tally-tool-link">
                Try the free Excel to Tally XML converter
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* ── Everything a Distributor Needs, in One App (8 Categories) ── */}
      <FeaturesCatalog />

      {/* ── Verified Customer Stories / Video Testimonials ── */}
      <VideoTestimonials />

      {/* ── Pricing (ported intact from the pre-v3 page; .rate-* DOM is
             pinned by pricing-table.test.jsx — restyle only via .home-v3) ── */}
      <section className="pricing-section" id="pricing">
        <div className="container">
          {/* Header and term switch share one row so the title is still on
              screen when the first price is. The old stacked header pushed
              the table 450px down and the section lost its own heading. */}
          <div className="rate-head reveal">
            <div className="rate-head-copy">
              <span className="section-label">Pricing</span>
              <h2 className="section-title rate-title tabular-nums">
                Two plans. {planPriceRange()} per year. GST extra.
              </h2>
              <p className="section-subtitle rate-subtitle">
                Pick one, add what you need. 7-day free trial on every plan.
              </p>
            </div>
          </div>

            {/* Plan picker. Desktop shows both columns at once; below 900px
                a table cannot, so this selects the single column on show. */}
            <div className="rate-picker" role="group" aria-label="Choose a plan to compare">
            {pricing.plans.map((plan, i) => (
              <button
                key={plan.plan}
                type="button"
                className={`rate-picker-option${activePlan === i ? ' rate-picker-option--active' : ''}`}
                aria-pressed={activePlan === i}
                onClick={() => setActivePlan(i)}
              >
                {plan.plan}
              </button>
            ))}
          </div>

          <div className="rate-table" data-active-plan={activePlan}>
            <div className="rate-table-head">
              <div className="rate-table-corner">
                <span className="rate-corner-title">What you get</span>
                <span className="rate-corner-note">
                  Every plan carries the one below it. Prices are per business, per year, GST extra.
                </span>
              </div>
              {pricing.plans.map((plan, i) => {
                const quote = planPricing(plan, pricing.defaultTerm);
                return (
                  <div
                    key={plan.plan}
                    className={`rate-col rate-col--${i} rate-plan${plan.highlighted ? ' rate-plan--hero' : ''}`}
                  >
                    {plan.badge && <span className="rate-plan-badge">{plan.badge}</span>}
                    <span className="rate-plan-name">{plan.plan}</span>
                    <span className="rate-plan-price tabular-nums">{quote.price}</span>
                    <span className="rate-plan-period">per year + GST</span>
                    {plan.meta && <span className="rate-plan-meta">{plan.meta}</span>}
                    {plan.quota && <span className="rate-plan-quota tabular-nums">{plan.quota}</span>}
                    <span className="rate-plan-note">Billed yearly</span>
                  </div>
                );
              })}
            </div>

            {pricing.matrix.map((group) => (
              <div className="rate-group" key={group.group}>
                <div className="rate-group-title">{group.group}</div>
                {group.rows.map((row) => (
                  <div className="rate-row" key={row.label}>
                    <div className="rate-row-label">{row.label}</div>
                    {pricing.plans.map((plan, i) => (
                      <div
                        key={plan.plan}
                        className={`rate-col rate-col--${i} rate-cell${plan.highlighted ? ' rate-cell--hero' : ''}`}
                      >
                        {i >= row.from ? (
                          <>
                            <Check size={16} className="rate-tick" aria-hidden="true" />
                            <span className="sr-only">{`Included in ${plan.plan}`}</span>
                          </>
                        ) : (
                          <>
                            <span className="rate-dash" aria-hidden="true" />
                            <span className="sr-only">{`Not in ${plan.plan}`}</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}

            <div className="rate-extra-user">
              <span className="rate-extra-user-price tabular-nums">{pricing.extraUser.price}</span>
              <p className="rate-extra-user-text tabular-nums">
                <strong>{pricing.extraUser.headline}</strong> {pricing.extraUser.note}
              </p>
            </div>

            <div className="rate-addons" aria-label="Add-ons bought separately on either plan">
              <div className="rate-addons-title">
                Add-ons
                <span className="rate-addons-sub">bought separately on either plan</span>
              </div>
              <ul className="rate-addons-list">
                {pricing.addons
                  .filter((addon) => addon.label !== 'Extra user')
                  .map((addon) => (
                    <li className="rate-addon" key={addon.label}>
                      <div className="rate-addon-head">
                        <span className="rate-addon-label">{addon.label}</span>
                        <span className="rate-addon-price tabular-nums">{addon.price}/yr</span>
                      </div>
                      <span className="rate-addon-note">{addon.note}</span>
                    </li>
                  ))}
              </ul>
              <div className="rate-addons-foot">
                <p className="rate-addons-cta tabular-nums">{pricing.addonsCta}</p>
              </div>
            </div>
          </div>

          <div className="rate-custom-erp-banner">
            <span>For Customised ERP, </span>
            <Link to="/customised-erp" className="rate-custom-erp-link">
              follow the link <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="home-pricing-strip-cta">
            <WhatsAppCTA context="pricing">Ask about pricing on WhatsApp</WhatsAppCTA>
            <CalendarCTA context="pricing" variant="link" className="home-pricing-strip-link">
              or get full pricing in a <span className="tabular-nums">15-min</span> demo <ArrowRight size={16} />
            </CalendarCTA>
          </div>
        </div>
      </section>

      {/* ── Data safety / legitimacy (ported; pinned by home-trust.test.jsx).
             The testimonial wall that sat here moved up into the proof strip
             (2026-08-06): proof now lands before the pricing decision. ── */}
      <section className="tally-section trust-section" id="data-safety">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">{trustSection.overline}</span>
            <h2 className="section-title">{trustSection.heading}</h2>
            <p className="section-subtitle">{trustSection.subtitle}</p>
          </div>
          <div className="tally-grid">
            {trustSection.points.map((point) => {
              const Icon = trustIconMap[point.icon] || Shield;
              return (
                <div key={point.title} className="tally-card">
                  <div className="tally-card-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{point.title}</h3>
                  <p>{point.body}</p>
                  {point.links && (
                    <p className="trust-store-links">
                      {point.links.map((link) => (
                        <a
                          key={link.label}
                          href={appLinks[link.hrefKey]}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label} <ArrowUpRight size={13} />
                        </a>
                      ))}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <p className="trust-article-link">
            <Link to={trustSection.articleLink.href}>
              {trustSection.articleLink.label} <ArrowRight size={15} />
            </Link>
          </p>
        </div>
      </section>

      {/* ── FAQ (ported; feeds faqPageSchema above) ── */}
      <section className="faq-section" id="faq">
        <div className="container">
          <div className="section-header reveal">
            <span className="section-label">Questions</span>
            <h2 className="section-title">What distributors ask before signing up</h2>
          </div>
          <div className="faq-list">
            {homeFaqItems.map((item, i) => (
              <FAQItem
                key={item.question}
                item={item}
                isOpen={faqIndex === i}
                onToggle={() => setFaqIndex(i === faqIndex ? -1 : i)}
                delay={i * 50}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer CTA band (ported) ── */}
      <section className="final-cta" id="final-cta">
        <div className="container">
          <div className="final-cta-content">
            <h2>See your own Tally on the phone.</h2>
            {/* The onboarding-speed line ships behind the operator eyeball
                (open question 2 in the 2026-08-06 plan): KYC ~24h and
                same-day Tally connect mirror the long-standing FAQ claim,
                but the operator confirms before merge. */}
            <p className="tabular-nums">
              Talk to us for 15 minutes. Leave with a clear picture of whether Takkada fits your
              business. KYC clears in about 24 hours, and Tally connects the same day.
            </p>
            <div className="final-cta-actions">
              <WhatsAppCTA context="final-cta" variant="dark" />
              <CalendarCTA context="final-cta" variant="link" className="final-cta-secondary-link">
                or book a <span className="tabular-nums">15-min</span> demo <ArrowRight size={16} />
              </CalendarCTA>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
