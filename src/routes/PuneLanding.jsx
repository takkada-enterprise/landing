import { useState } from 'react';
import Link from '../components/SiteLink.jsx';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BarChart3,
  Boxes,
  Building2,
  Cpu,
  Factory,
  FileCheck2,
  Handshake,
  Landmark,
  Layers,
  MessageSquareText,
  PackageCheck,
  PhoneCall,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import Seo from '../components/Seo';
import PlayablePhone from '../components/PlayablePhone';
import WhatsAppCTA from '../components/WhatsAppCTA';
import CalendarCTA from '../components/CalendarCTA';
import FAQItem from '../components/FAQItem';
import { WhatsAppIcon } from '../components/WhatsAppCTA';
import { breadcrumbSchema, faqPageSchema, softwareApplicationSchema } from '../data/schema';
import { JOBS, HERO_HOME, jobHref } from '../data/heroHotspots';

const PUNE_SEO = {
  title: 'Takkada Pune | All in One Business Accounting App',
  description:
    'Takkada with on-ground support and implementation in Pune and nearby areas by Value Data System and partners. Billing, e-way bill, stock, AI calls, dispatch.',
  path: '/pune',
};

const BREADCRUMB_TRAIL = [
  { name: 'Home', url: 'https://takkada.com/' },
  { name: 'Pune & Nearby Areas', url: 'https://takkada.com/pune/' },
];

const KEY_CAPABILITIES = [
  {
    icon: ReceiptText,
    title: 'GST Billing',
    description:
      'Create tax invoices, sales orders, delivery challans, and credit notes with batch-wise pricing and item descriptions straight from phone or desktop.',
    href: '/tally-on-mobile',
  },
  {
    icon: FileCheck2,
    title: 'E-Way Billing & E-Invoice',
    description:
      'Generate B2B e-invoices with IRN and QR codes and raise or cancel e-way bills directly from your phone without separate portal logins.',
    href: '/e-way-bill-from-phone',
  },
  {
    icon: MessageSquareText,
    title: 'Automated Payment Reminders',
    description:
      'Send scheduled reminders by bill date or due date with pending bills, ledger PDFs, and a direct UPI pay link attached.',
    href: '/send-payment-reminders-automatically',
  },
  {
    icon: PhoneCall,
    title: 'AI Voice Calling',
    description:
      'Automated AI follow-up calls speak with overdue buyers in natural Indian languages and log every payment promise automatically.',
    href: '/ai-collection-calls',
  },
  {
    icon: Boxes,
    title: 'Stock & Inventory Management',
    description:
      'Monitor live stock across multiple godowns, track batch and expiry or serial/IMEI numbers, and run physical stock verification counts.',
    href: '/godown-wise-stock-on-mobile',
  },
  {
    icon: BarChart3,
    title: '20+ Tally Reports on Mobile',
    description:
      'Check item-wise sales, vanished customer churn, party ageing, purchase analytics, and profit per invoice from your pocket or browser.',
    href: '/tally-reports-on-mobile',
  },
  {
    icon: Users,
    title: 'Salesman Access & Tracking',
    description:
      'Give field reps assigned party visibility, live stock rates, GPS photo check-ins, route beats, targets, and salesman-wise sales reports.',
    href: '/salesman-app-tally',
  },
  {
    icon: WhatsAppIcon,
    title: 'Own-Number WhatsApp Messaging',
    description:
      'Dispatch invoices, ledger statements, and payment reminders directly from your own verified business WhatsApp number.',
    href: '/share-ledger-statement-whatsapp',
  },
  {
    icon: Truck,
    title: 'Dispatch & Delivery Module',
    description:
      'Build route loading sheets, capture geo-tagged Proof of Delivery photos at the retailer door, log returns, and approve driver collections.',
    href: '/proof-of-delivery-app-tally',
  },
];

const VALUE_DATA_PILLARS = [
  {
    step: '01',
    icon: Sparkles,
    title: 'Always Up-to-Date Tech',
    body: 'Continuously upgraded on modern technology so your business never gets stuck on outdated software.',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Built Around Your ROI',
    body: 'Custom ERP workflows tailored to your daily operations to save staff hours and raise efficiency.',
  },
  {
    step: '03',
    icon: TrendingUp,
    title: 'Scales as You Grow',
    body: 'Starts with local operations and expands smoothly across branches, warehouses, and multi-company reporting.',
  },
  {
    step: '04',
    icon: ShieldCheck,
    title: 'Reliable Security & Support',
    body: 'Dependable software backed by strict security controls, steady performance, and long-term local support.',
  },
  {
    step: '05',
    icon: Handshake,
    title: (
      <>
        <span className="tabular-nums">11+</span> Years Partner Network
      </>
    ),
    body: (
      <>
        Value Data System works with channel partners across the region for over{' '}
        <span className="tabular-nums">11</span> years to deliver proven setups.
      </>
    ),
  },
  {
    step: '06',
    icon: BadgeCheck,
    title: (
      <>
        <span className="tabular-nums">30+</span> Years Domain Experience
      </>
    ),
    body: (
      <>
        Over <span className="tabular-nums">30</span> years of industry experience helps VDS
        consult quickly and map the right workflow from day one.
      </>
    ),
  },
];

const PUNE_INDUSTRIES = [
  {
    icon: Factory,
    title: 'Manufacturing',
    body: 'Manage production runs, Bill of Materials (BOM), raw material consumption, godown inventory control, GST compliance, and management MIS reports across Chakan, Bhosari, and Pimpri-Chinchwad.',
  },
  {
    icon: ShoppingBag,
    title: 'Trading, Wholesale & Retail',
    body: 'Run high-volume GST billing counters, POS and wholesale invoicing, trade schemes, ladder discounts, and accurate stock reconciliation across multiple branches.',
  },
  {
    icon: Building2,
    title: 'Real Estate & Construction',
    body: 'Track site-wise material movement, contractor and supplier payments, milestone billing, and real-time cash flow visibility across multiple ongoing projects.',
  },
  {
    icon: PackageCheck,
    title: 'FMCG, Pharma & Auto Parts',
    body: 'Handle batch and expiry billing, vehicle part cross-referencing, salesman beat planning, retailer order links, and van loading sheets from phone.',
  },
  {
    icon: Landmark,
    title: 'Finance & Accounting Teams',
    body: 'Automate bank statement matching, simplify ledger and receivable follow-ups, generate consolidated multi-company reports, and maintain clean GST-ready books.',
  },
  {
    icon: Cpu,
    title: 'Custom Industry Workflows',
    body: 'From industrial hardware and electrical suppliers to logistics and hospitality across Pune, Talegaon, Baramati, Satara, and Ahmednagar, every workflow adapts to your floor.',
  },
];

const PUNE_FAQS = [
  {
    q: 'Who provides setup, training, and ongoing support in Pune and nearby areas?',
    a: 'Value Data System and its partners provide complete local support and on-ground execution across Pune, Pimpri-Chinchwad, Chakan, Bhosari, Talegaon, Baramati, and nearby industrial belts, covering installation, configuration, team onboarding, and ongoing troubleshooting.',
  },
  {
    q: 'Can we send WhatsApp invoices and payment reminders from our own number?',
    a: 'Yes. Invoices, ledger statements, and payment reminders can go out automatically through Takkada or straight from your own verified business WhatsApp number.',
  },
  {
    q: 'Does Takkada cover salesman access, dispatch, and delivery tracking?',
    a: 'Yes. Salesmen can log GPS-tagged shop visits, book orders against live stock, and view assigned party balances, while delivery drivers use route loading sheets and geo-tagged Proof of Delivery.',
  },
  {
    q: 'What if our business has custom ERP requirements?',
    a: 'Tell us what your workflow needs. Beyond standard billing, inventory, reports, AI calling, and dispatch, we design custom modules, approval flows, and industry-specific billing setups around your diverse business processes.',
  },
  {
    q: 'Do we have to replace our existing Tally setup to use Takkada?',
    a: 'No. Takkada works alongside your existing PC accounting setup and syncs entries cleanly in real time, giving your owners, billing desk, salesmen, and drivers mobile and web access without disrupting your accounting team.',
  },
];

export default function PuneLanding() {
  const [faqIndex, setFaqIndex] = useState(-1);
  const faqSchemaItems = PUNE_FAQS.map((item) => ({ question: item.q, answer: item.a }));

  return (
    <div className="home-v3 pune-page">
      <Seo
        title={PUNE_SEO.title}
        description={PUNE_SEO.description}
        path={PUNE_SEO.path}
        schemas={[
          softwareApplicationSchema(),
          faqPageSchema(faqSchemaItems),
          breadcrumbSchema(BREADCRUMB_TRAIL),
        ]}
      />

      {/* ── Hero (matching homepage PlayablePhone layout + Pune Value Data System support) ── */}
      <section className="hv3-hero" id="product">
        <div className="hv3-hero-grid">
          <div className="hv3-hero-copy">
            <span className="hv3-hero-overline">Pune &amp; Nearby Areas · Value Data System</span>
            <h1 className="hero-title">{HERO_HOME.headline}</h1>
            <p className="hero-subtitle">
              <strong className="hv3-hero-tap">
                <span className="hv3-hero-tap-dot" aria-hidden="true" />
                {HERO_HOME.tap}
              </strong>
            </p>
            <p className="hv3-hero-tagline">All in one Business Accounting Software</p>
            <div className="hv3-hero-cta">
              <WhatsAppCTA context="pune">Chat on WhatsApp</WhatsAppCTA>
            </div>
            <p className="pune-hero-support">
              On-ground support and implementation in Pune and nearby areas by Value Data System
              and its partners.
            </p>
          </div>
          <PlayablePhone />
          <nav className="hv3-hero-jobs" aria-label="Go to a feature">
            {JOBS.map((j) => (
              <Link key={j.label} to={jobHref(j)} className="hv3-job">
                {j.label}
                <small>{j.hint}</small>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* ── All Key Capabilities Explicitly Requested ── */}
      <section className="pune-section pune-section--white" id="capabilities">
        <div className="container">
          <div className="pune-section-head">
            <span className="section-label">Key Features</span>
            <h2 className="section-title pune-section-title">
              Everything Your Operations Need Under One Roof
            </h2>
            <p className="section-subtitle">
              From GST billing and e-way bills to AI payment follow-ups, salesman tracking, dispatch
              delivery, and WhatsApp from your own number.
            </p>
          </div>

          <div className="pune-cap-grid">
            {KEY_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article key={cap.title} className="pune-cap-card">
                  <div className="pune-icon-box" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3 className="pune-card-title">{cap.title}</h3>
                  <p className="pune-card-body">{cap.description}</p>
                  <div className="pune-cap-actions">
                    <Link to={cap.href} className="pune-card-link">
                      See details <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    <WhatsAppCTA
                      context="pune"
                      variant="secondary"
                      message={`Hi, I am in Pune and want to see ${cap.title} in Takkada with support from Value Data System and partners.`}
                    >
                      Chat on WhatsApp
                    </WhatsAppCTA>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pune-section-wa">
            <WhatsAppCTA context="pune">Chat on WhatsApp for a Feature Walkthrough</WhatsAppCTA>
          </div>
        </div>
      </section>

      {/* ── Why Choose Takkada with Value Data System in Pune ── */}
      <section className="pune-section pune-section--surface" id="value-data-system">
        <div className="container">
          <div className="pune-section-head">
            <span className="section-label">Pune Support &amp; Execution</span>
            <h2 className="section-title pune-section-title">
              Why Businesses in Pune Choose Takkada with Value Data System
            </h2>
            <p className="section-subtitle">
              Choosing the right software is half the job. With <strong>Value Data System and its
              partners</strong> handling implementation, training, and daily execution in Pune and
              nearby areas, your team receives full support from day one.
            </p>
          </div>

          <div className="pune-pillars-grid">
            {VALUE_DATA_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article key={pillar.step} className="pune-pillar-card">
                  <div className="pune-pillar-head">
                    <span className="pune-pillar-step tabular-nums">{pillar.step}</span>
                    <span className="pune-icon-box" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                  </div>
                  <h3 className="pune-card-title">{pillar.title}</h3>
                  <p className="pune-card-body">{pillar.body}</p>
                </article>
              );
            })}
          </div>

          <div className="pune-ca-note">
            <Award size={20} aria-hidden="true" />
            <span>
              <strong>Trusted by accounting professionals:</strong> Personally recognised by CA
              Chapters across the region while working with Tally.
            </span>
          </div>

          <div className="pune-section-wa">
            <WhatsAppCTA context="pune">
              Talk to Value Data System &amp; Takkada on WhatsApp
            </WhatsAppCTA>
          </div>
        </div>
      </section>

      {/* ── Industries Served in Pune ── */}
      <section className="pune-section pune-section--white" id="industries">
        <div className="container">
          <div className="pune-section-head">
            <span className="section-label">Built for Your Sector</span>
            <h2 className="section-title pune-section-title">
              Solutions Across Pune&rsquo;s Key Industries
            </h2>
            <p className="section-subtitle">
              Tailored workflows backed locally across Pimpri-Chinchwad, Chakan, Talegaon,
              Hadapsar, Baramati, Satara, and Ahmednagar.
            </p>
          </div>

          <div className="pune-industries-grid">
            {PUNE_INDUSTRIES.map((sector) => {
              const Icon = sector.icon;
              return (
                <article key={sector.title} className="pune-industry-card">
                  <div className="pune-icon-box" aria-hidden="true">
                    <Icon size={22} />
                  </div>
                  <h3 className="pune-card-title">{sector.title}</h3>
                  <p className="pune-card-body">{sector.body}</p>
                </article>
              );
            })}
          </div>

          <div className="pune-section-wa">
            <WhatsAppCTA context="pune">Discuss Your Business Setup on WhatsApp</WhatsAppCTA>
          </div>
        </div>
      </section>

      {/* ── Custom ERP Requirements ── */}
      <section className="pune-section pune-section--surface" id="custom-erp">
        <div className="container">
          <div className="pune-custom-erp-card">
            <div className="pune-custom-erp-copy">
              <span className="pune-custom-overline">
                <Sparkles size={14} aria-hidden="true" /> Custom ERP Solutions
              </span>
              <h2 className="pune-custom-title">Have Custom ERP Requirements?</h2>
              <p className="pune-custom-body">
                We will design Takkada according to your diverse business needs. Whether you need
                custom billing counters, multi-level voucher approvals, BOM manufacturing runs,
                barcode label designers, party-specific ordering portals, or consolidated reports
                across companies, Value Data System and the Takkada team configure the product around
                your workflow.
              </p>
              <div className="pune-custom-actions">
                <WhatsAppCTA context="pune-custom-erp" variant="primary">
                  Chat on WhatsApp About Custom ERP
                </WhatsAppCTA>
                <Link to="/customised-erp" className="cta-btn cta-btn--dark">
                  Explore Customised ERP Modules <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQs ── */}
      <section className="pune-section pune-section--white" id="faq">
        <div className="container">
          <div className="pune-section-head">
            <span className="section-label">Questions</span>
            <h2 className="section-title pune-section-title">
              Common Questions from Pune Businesses
            </h2>
          </div>

          <div className="faq-list pune-faq-list">
            {PUNE_FAQS.map((item, idx) => (
              <FAQItem
                key={item.q}
                item={{ question: item.q, answer: item.a }}
                isOpen={faqIndex === idx}
                onToggle={() => setFaqIndex(faqIndex === idx ? -1 : idx)}
              />
            ))}
          </div>

          <div className="pune-section-wa">
            <WhatsAppCTA context="pune">Ask Your Question on WhatsApp</WhatsAppCTA>
          </div>
        </div>
      </section>

      {/* ── Final CTA Banner ── */}
      <section className="pune-cta-section">
        <div className="container">
          <div className="pune-cta-banner">
            <span className="pune-custom-overline">Get Started in Pune</span>
            <h2 className="pune-cta-title">
              See Takkada Running on Your Own Business Workflow
            </h2>
            <p className="pune-cta-body">
              Message us directly on WhatsApp or schedule a <span className="tabular-nums">15-min</span>{' '}
              call. Value Data System and its partners will walk you through every module and handle
              complete local rollout and support.
            </p>
            <div className="pune-cta-buttons">
              <WhatsAppCTA context="pune" variant="primary">
                Chat on WhatsApp Now
              </WhatsAppCTA>
              <CalendarCTA context="pune" buttonVariant="secondary">
                Book a 15-min Demo
              </CalendarCTA>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
