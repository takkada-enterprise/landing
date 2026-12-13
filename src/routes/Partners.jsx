import { useState } from 'react';
import Link from '../components/SiteLink.jsx';
import { ArrowRight, BadgeIndianRupee, Handshake, MessageCircle, User, Workflow } from 'lucide-react';
import Seo from '../components/Seo';
import CTAButton from '../components/CTAButton';
import FAQItem from '../components/FAQItem';
import WhatsAppCTA, { WhatsAppIcon } from '../components/WhatsAppCTA';
import { faqPageSchema } from '../data/schema';
import { appLinks } from '../data/siteContent';
import { usePhoneModal } from '../context/PhoneModalContext';
import { setMetaUserPhone, track, trackMetaLead } from '../lib/track';
import { whatsappHref } from '../lib/whatsapp';

const partnerBenefits = [
  {
    icon: BadgeIndianRupee,
    title: 'Recurring revenue on every client onboarded',
    body: 'Pocket commission not just on day one, but every single time they renew. Clients stick with it because reconciliation finally stops being a nightmare, meaning those renewals happen like clockwork.',
  },
  {
    icon: Handshake,
    title: 'Zero conflict with your Tally licence sales',
    body: 'Takkada simply layers right on top of Tally. Your core Tally deals and renewal margins stay completely untouched—your client writes two cheques, and you earn on both.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp-first workflow your clients already use',
    body: 'Reminders, invoices, and payment links go straight to WhatsApp. Your clients don’t have to waste time figuring out some brand-new app just to get paid.',
  },
  {
    icon: Workflow,
    title: 'End to end: reminders, UPI, reconciliation, GST',
    body: 'From automated payment nudges and zero-MDR UPI collections to auto-syncing back into Tally, e-invoices, and e-way bills right from a phone—one tool handles the entire collections loop.',
  },
];

const clientWins = [
  'Higher collection rates from automatic reminders on their own WhatsApp number',
  'Auto reconciliation directly into Tally',
  'No manual follow ups, no screenshot verification',
  'T+1 settlement to the bank account',
];

const audienceList = [
  'Tally Solution Partners and Tally Certified Partners',
  'Independent ERP resellers',
  'Practising CAs and accounting firms managing distributor clients',
  'Channel partners with an existing SMB or distributor base',
];

const partnerFaqs = [
  {
    question: 'How does the commission structure work?',
    answer:
      'Partners earn recurring commission on every plan sold and on every renewal, paid out by the 5th of every month via UPI. The exact commercials are confirmed in your partner agreement.',
  },
  {
    question: 'Will Takkada interfere with my Tally licence renewals?',
    answer:
      'No. Takkada is a layer on top of Tally. Your client keeps their Tally licence with you, renews with you, and runs Takkada alongside. Tally is the neighbour, not the competitor.',
  },
  {
    question: 'How long does onboarding a client take?',
    answer:
      'Most distributors are live in under an hour. The Tally connector takes about 30 minutes to set up on the client machine. The mobile app takes 15 minutes for the team to learn. KYC activation finishes within 24 hours and the payment gateway in 4 to 7 working days.',
  },
  {
    question: 'Do I need technical skills to sell or set up Takkada?',
    answer:
      'No. If you can install Tally and understand a distributor’s receivables, you can sell and set up Takkada. The first 3 customers are done with you: Takkada handles those installs end to end while you observe, so you are never left figuring it out alone.',
  },
  {
    question: 'Is there a partner portal or dashboard?',
    // TODO: confirm with founder once portal scope is finalized.
    answer:
      'A partner dashboard with client status, commission tracking, and payouts is on the roadmap. Until then, you receive a monthly statement and can ping the founder directly for any client question.',
  },
];

const seo = {
  title: 'Partner with Takkada | For Tally Partners',
  description:
    'Earn recurring commission on every Tally customer you bring to Takkada. Sell it alongside your Tally licence. Reminders, UPI, auto reconciliation.',
  canonical: '/partners/',
};

const breadcrumb = [
  { name: 'Home', url: 'https://takkada.com/' },
  { name: 'Partners', url: 'https://takkada.com/partners/' },
];

const PARTNER_MODAL_OPTIONS = Object.freeze({
  title: 'Talk to the founder',
  subtitle: 'Drop your number. The next screen books a 20-minute slot with Ronak.',
  submitLabel: 'Continue to calendar',
});

function buildBreadcrumbSchema(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      item: entry.url,
    })),
  };
}

const PARTNER_PILLS = [
  'Monthly UPI Payouts',
  'First 3 Sales Done With You',
  'Zero Investment to Start',
];

function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function Partners() {
  const { openWith } = usePhoneModal();
  const openPartnerModal = () => openWith(PARTNER_MODAL_OPTIONS);
  const [partnerName, setPartnerName] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedHref, setSubmittedHref] = useState('');

  const handlePartnerSubmit = (e) => {
    e.preventDefault();
    const cleanName = partnerName.trim();
    const cleanPhone = normalizeIndianPhone(partnerPhone);

    if (!cleanName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setFormError('');
    const message = `Hi, I want to become a Takkada Partner. Name: ${cleanName}, Phone: +91 ${cleanPhone}.`;
    const waUrl = whatsappHref('partners', message);
    if (!waUrl) return;

    setMetaUserPhone(cleanPhone);
    trackMetaLead('whatsapp_click');
    track('whatsapp_cta_click', { cta_context: 'partners-hero-form' });
    setSubmittedHref(waUrl);

    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <Seo
        title={seo.title}
        description={seo.description}
        path={seo.canonical}
        schemas={[
          faqPageSchema(partnerFaqs),
          buildBreadcrumbSchema(breadcrumb),
        ]}
      />

      {/* ── Hero ── */}
      <section className="hero icp-hero partner-hero" id="hero">
        <div className="container">
          <div className="partner-hero-grid">
            <div className="hero-content icp-hero-content partner-hero-copy">
              <nav aria-label="Breadcrumb" className="icp-breadcrumb">
                {breadcrumb.map((item, i) => (
                  <span key={item.url}>
                    {i > 0 && <span className="icp-breadcrumb-sep" aria-hidden="true">/</span>}
                    {i === breadcrumb.length - 1 ? (
                      <span aria-current="page">{item.name}</span>
                    ) : (
                      <a href={item.url}>{item.name}</a>
                    )}
                  </span>
                ))}
              </nav>
              <span className="section-label hero-overline">BECOME A TAKKADA PARTNER</span>
              <h1 className="hero-title partner-hero-title">
                Turn Your Client Network Into{' '}
                <span className="partner-hero-accent">Recurring Monthly Income</span>
              </h1>
              <p className="hero-subtitle icp-hero-subtitle">
                Recommend Takkada alongside Tally or your clients&rsquo; existing billing workflows
                and earn recurring commission on every signup and renewal.
              </p>
              <div className="partner-hero-pills">
                {PARTNER_PILLS.map((label) => (
                  <span key={label} className="partner-hero-pill">
                    <span className="partner-pill-dot" aria-hidden="true" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="partner-form-card">
              <h2 className="partner-form-title">Become a Partner</h2>
              <div className="partner-form-steps" aria-hidden="true">
                <span className="is-active" />
                <span />
              </div>

              <form className="partner-form" onSubmit={handlePartnerSubmit} noValidate>
                <label className="partner-input-wrap">
                  <span className="partner-input-icon" aria-hidden="true">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="Name"
                    aria-label="Your name"
                    autoComplete="name"
                  />
                </label>

                <label className="partner-input-wrap partner-phone-wrap">
                  <span className="partner-phone-prefix" aria-hidden="true">
                    <span role="img" aria-label="India">+91</span>
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    inputMode="numeric"
                    value={partnerPhone}
                    onChange={(e) => setPartnerPhone(e.target.value)}
                    placeholder="Enter Phone"
                    aria-label="Phone number"
                    autoComplete="tel-national"
                  />
                </label>

                {formError && (
                  <p className="partner-form-error" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="cta-btn cta-btn--primary partner-submit-btn"
                  disabled={!appLinks.whatsappNumber}
                >
                  <WhatsAppIcon size={18} /> Register on WhatsApp
                </button>

                {submittedHref && (
                  <p className="partner-form-note">
                    <a
                      href={submittedHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="partner-wa-fallback"
                    >
                      Continue to WhatsApp chat <ArrowRight size={14} aria-hidden="true" />
                    </a>
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why partner ── */}
      <section className="tally-section" id="why-partner">
        <div className="container">
          <div className="section-header">
            <span className="section-label">WHY PARTNER WITH TAKKADA</span>
            <h2 className="section-title">Same customer, deeper wallet share.</h2>
          </div>
          <div className="tally-grid">
            {partnerBenefits.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="tally-card">
                  <div className="tally-card-icon">
                    <Icon size={22} />
                  </div>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Client wins strip ── */}
      <section className="icp-scenario-section" id="client-wins">
        <div className="container">
          <div className="icp-scenario-inner">
            <span className="section-label">WHAT YOUR CLIENT GETS</span>
            <ul className="partner-wins-list">
              {clientWins.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Audience ── */}
      <section className="tally-section" id="audience">
        <div className="container">
          <div className="section-header">
            <span className="section-label">WHO THIS IS FOR</span>
            <h2 className="section-title">If your business already touches Tally users, this fits.</h2>
          </div>
          <div className="partner-audience-list">
            {audienceList.map((line) => (
              <div key={line} className="partner-audience-row">
                <span className="partner-audience-bullet" aria-hidden="true" />
                <p>{line}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <FAQSection items={partnerFaqs} />

      {/* ── Footer CTA ── */}
      <section className="final-cta" id="final-cta">
        <div className="container">
          <div className="final-cta-content">
            <h2>
              Already have a client in mind?
              <br />
              Book a <span className="tabular-nums">20</span>-minute call.
            </h2>
            <p>
              We will walk through their Tally setup, the receivables shape, and exactly what changes when Takkada goes on top. For businesses in Pune and nearby areas, see <Link to="/pune" style={{ color: '#9CCBEA', textDecoration: 'underline' }}>local execution with Value Data System</Link>.
            </p>
            <div className="final-cta-actions">
              <WhatsAppCTA context="partners">Chat on WhatsApp</WhatsAppCTA>
              <CTAButton variant="dark" type="button" onClick={openPartnerModal}>
                Book a meeting with the founder <ArrowRight size={18} />
              </CTAButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function FAQSection({ items }) {
  const [openIndex, setOpenIndex] = useState(-1);
  return (
    <section className="faq-section" id="faq">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Before you sign up</h2>
        </div>
        <div className="faq-list">
          {items.map((item, i) => (
            <FAQItem
              key={item.question}
              item={item}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(i === openIndex ? -1 : i)}
              delay={i * 50}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Partners;
