/*
 * Shared frame for the free tool pages (invoice and purchase order generators,
 * GST, EMI and GST late fee calculators). It carries the same hero, chips,
 * Tally-on-mobile CTA band, guide column and FAQ accordion that
 * /excel-to-tally introduced, so every tool page reads as one family and a new
 * tool only has to supply its own working area and guide copy.
 *
 * Motion: none. The FAQ accordion brings its own.
 */
import { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import Seo from './Seo';
import Breadcrumb from './Breadcrumb';
import WhatsAppCTA from './WhatsAppCTA';
import CalendarCTA from './CalendarCTA';
import FAQItem from './FAQItem';
import Link from './SiteLink.jsx';
import { breadcrumbSchema, faqPageSchema } from '../data/schema';
import { contactInfo } from '../data/siteContent';
import { FREE_TOOLS } from '../data/freeTools';

const SITE = 'https://takkada.com';

export function toolAppSchema({ path, name, description }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${SITE}${path}/#app`,
    name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web browser',
    url: `${SITE}${path}/`,
    description,
    publisher: { '@id': `${SITE}/#organization` },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };
}

export default function FreeToolLayout({
  seo,
  crumb,
  appName,
  overline = 'Free tool',
  title,
  sub,
  chips = ['No login', 'Runs in your browser'],
  cta,
  ctaContext,
  faqs,
  guide,
  disclaimer,
  className = '',
  children,
}) {
  const [faqIndex, setFaqIndex] = useState(-1);
  const trail = [
    { name: 'Home', url: `${SITE}/` },
    { name: crumb, url: `${SITE}${seo.path}/` },
  ];
  const otherTools = FREE_TOOLS.filter((t) => t.path !== seo.path);

  return (
    <div className={`ett-page ftl-page ${className}`.trim()}>
      <Seo
        title={seo.title}
        description={seo.description}
        path={seo.path}
        schemas={[
          toolAppSchema({ path: seo.path, name: appName, description: seo.description }),
          faqPageSchema(faqs.map((f) => ({ question: f.q, answer: f.a }))),
          breadcrumbSchema(trail),
        ]}
      />

      <section className="ett-hero ftl-hero">
        <div className="container">
          <Breadcrumb trail={trail} />
          <div className="ett-hero-head">
            <span className="section-label">{overline}</span>
            <h1 className="ett-hero-title">{title}</h1>
            <p className="ett-hero-sub">{sub}</p>
            <div className="ett-trust-chips">
              {chips.map((chip, i) => (
                <span className="ett-chip" key={chip}>
                  {i === 0 && <Lock size={14} aria-hidden="true" />}
                  {i === 1 && <ShieldCheck size={14} aria-hidden="true" />}
                  {chip}
                </span>
              ))}
            </div>
          </div>

          {children}

          <div className="ett-cta-box ftl-cta">
            <div className="ett-cta-copy">
              <span className="ett-cta-eyebrow">{cta.eyebrow}</span>
              <h3>{cta.heading}</h3>
              <p>{cta.body}</p>
            </div>
            <div className="ett-cta-buttons">
              <CalendarCTA context={ctaContext} buttonVariant="dark">
                Book a demo
              </CalendarCTA>
              <WhatsAppCTA context={ctaContext} variant="primary">
                Chat on WhatsApp ({contactInfo.phone})
              </WhatsAppCTA>
            </div>
          </div>
        </div>
      </section>

      <article className="ett-guide-section">
        <div className="container ett-guide-container">
          {guide}

          <section className="ett-guide-block" id="faq">
            <h2 className="ett-section-heading">FAQs</h2>
            <div className="faq-list ett-faq-list">
              {faqs.map((item, idx) => (
                <FAQItem
                  key={item.q}
                  item={{ question: item.q, answer: item.a }}
                  isOpen={faqIndex === idx}
                  onToggle={() => setFaqIndex(faqIndex === idx ? -1 : idx)}
                />
              ))}
            </div>
          </section>

          <section className="ett-guide-block">
            <h2 className="ett-section-heading">More free tools</h2>
            <ul className="ftl-tool-links">
              {otherTools.map((t) => (
                <li key={t.path}>
                  <Link to={t.path}>{t.label}</Link>
                  <span>{t.blurb}</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="ett-disclaimer">
            {disclaimer ? `${disclaimer} ` : ''}Takkada is not affiliated with Tally Solutions Pvt. Ltd.
          </p>
        </div>
      </article>
    </div>
  );
}
