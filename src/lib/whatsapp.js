import { appLinks } from '../data/siteContent';
import { FEATURE_PAGES } from '../data/featurePages';

// Pre-filled messages per CTA context. The visitor lands in a WhatsApp chat
// with the founder, so each message names what they were reading — that is
// the triage signal. Written in the visitor's voice: plain sentences a
// distributor would actually send.
export const WHATSAPP_MESSAGES = {
  default:
    'Hi, I am on takkada.com and want to know more about Takkada for my business.',
  header:
    'Hi, I am on takkada.com and want to know more about Takkada for my business.',
  // 'home-hero' retired 2026-09-18 with the hero's WhatsApp button. The hero's
  // only CTA is now DemoTryCTA, which keeps `home-hero` as its ANALYTICS context
  // (the event series is continuous) but never reads this map: its kill-switch
  // branch hard-codes the 'demo' context below.
  features:
    'Hi, I am looking at the features on takkada.com and want a walkthrough.',
  // The /features hub, kept separate from the homepage section above so the
  // two surfaces stay distinguishable in the funnel.
  'features-hub':
    'Hi, I went through the features list on takkada.com and want help working out which parts my business needs.',
  pricing:
    'Hi, I am looking at Takkada pricing. Which plan fits my business?',
  // Kept separate from 'pricing' because the two lead somewhere different:
  // this one is a scoping conversation about companies or a server, not a
  // plan choice, and the founder needs to know which arrived.
  'bigger-setups':
    'Hi, I read the bigger setups part on takkada.com. I want to talk about running this across my companies, or on my own server.',
  'customised-erp':
    'Hi, I am looking at Customised ERP on takkada.com and want to discuss custom modules for my business.',
  pune:
    'Hi, I am in Pune and want to see Takkada for my business with support from Value Data System and partners.',
  'pune-custom-erp':
    'Hi, I am in Pune and have custom ERP requirements. I want to discuss designing Takkada around my business needs.',
  partners:
    'Hi, I want to become a Takkada Partner and earn recurring commission alongside my client network.',
  'excel-to-tally':
    'Hi, I used the Excel to Tally converter on takkada.com and want to see Takkada on mobile.',
  'excel-to-tally-error':
    'Hi, my Excel to Tally XML import failed and I need help with the error.',
  'free-invoice-generator':
    'Hi, I used the free invoice generator on takkada.com and want to see how billing works with Tally on mobile.',
  'purchase-order-generator':
    'Hi, I used the purchase order generator on takkada.com and want to see Takkada with Tally.',
  'gst-calculator':
    'Hi, I used the GST calculator on takkada.com and want to see Takkada on mobile.',
  'gst-late-fee-calculator':
    'Hi, I used the GST late fee calculator on takkada.com and want to see Takkada on mobile.',
  'business-loan-emi-calculator':
    'Hi, I used the business loan EMI calculator on takkada.com and want to see Takkada on mobile.',
  'final-cta':
    'Hi, I want to set up Takkada for my business. What is the next step?',
  'icp-mobile-tally':
    'Hi, I want to see my Tally receivables on my phone. Can you show me how Takkada does it?',
  'icp-for-distributors':
    'Hi, I run a distribution business with a big receivable book. I want to see how Takkada handles collections.',
  'icp-whatsapp-invoice':
    'Hi, I want my Tally invoices to reach customers on WhatsApp automatically. Can you show me?',
  'icp-auto-reconciliation':
    'Hi, I want to know more about auto-reconciliation for my business on Tally.',
  blog: 'Hi, I was reading an article on takkada.com and want to know more about Takkada.',
  comparison:
    'Hi, I am comparing Tally mobile apps. I want to see a demo of Takkada.',
  demo: 'Hi, I tried the demo company on takkada.com. I want to set this up for my own business.',
  'sticky-bar':
    'Hi, I am reading takkada.com on my phone and want to know more about Takkada.',
  'testimonial-video':
    'Hi, I saw Meet Patel\'s story from Dhanlaxmi Crop Science Limited on takkada.com and want to know more about Takkada for my business.',
  // 'story-order-to-cash' and 'story-team-sales' retired 2026-09-18 with the two
  // homepage story sections. The one story that replaced them (FollowOneInvoice)
  // ends in feature-page links, not a WhatsApp CTA, so it registers no context
  // of its own; a context nothing renders is a message that can never arrive.
  // Feature landing pages register their own context from their content entry,
  // so a new page arrives in the funnel already triaged instead of falling back
  // to the default message.
  ...Object.fromEntries(FEATURE_PAGES.map((page) => [page.waContext, page.waMessage])),
};

// Builds a wa.me click-to-chat URL for a CTA context. Returns null when no
// WhatsApp number is configured so callers can fall back to the calendar
// link instead of rendering a broken chat link.
export function whatsappHref(context = 'default', messageOverride) {
  const number = String(appLinks.whatsappNumber || '').replace(/\D/g, '');
  if (!number) return null;

  // Unknown contexts fall back to the default message at runtime (right for
  // a marketing site), but a typo'd context key would silently strip the
  // founder's triage signal — surface it during development.
  if (
    !messageOverride &&
    !WHATSAPP_MESSAGES[context] &&
    typeof import.meta !== 'undefined' &&
    import.meta.env?.DEV
  ) {
    console.warn(`[whatsapp] unknown CTA context "${context}" — using the default message`);
  }

  const message =
    messageOverride || WHATSAPP_MESSAGES[context] || WHATSAPP_MESSAGES.default;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

// The page a site-wide button (header, mobile menu, mobile sticky bar) sits
// on decides its message. Those buttons keep their own analytics context
// ('header', 'sticky-bar') so the funnel still shows which button was tapped,
// but the text the founder receives names the page the visitor was reading:
// a visitor on the e-way bill page asks about e-way bills, not about
// "Takkada for my business". Pages with no entry here keep the button's own
// generic message.
const CONTEXT_FOR_PATH = {
  ...Object.fromEntries(FEATURE_PAGES.map((page) => [`/${page.slug}`, page.waContext])),
  '/features': 'features-hub',
  '/tally-mobile-app-comparison': 'comparison',
  '/partners': 'partners',
  '/become-a-partner': 'partners',
  '/customised-erp': 'customised-erp',
  '/pune': 'pune',
  '/mobile-tally': 'icp-mobile-tally',
  '/for-distributors': 'icp-for-distributors',
  '/whatsapp-invoice-tally': 'icp-whatsapp-invoice',
  '/auto-reconciliation-tally': 'icp-auto-reconciliation',
  '/reconciliation': 'icp-auto-reconciliation',
  '/demo': 'demo',
  '/excel-to-tally': 'excel-to-tally',
  '/free-invoice-generator': 'free-invoice-generator',
  '/purchase-order-generator': 'purchase-order-generator',
  '/gst-calculator': 'gst-calculator',
  '/gst-late-fee-calculator': 'gst-late-fee-calculator',
  '/business-loan-emi-calculator': 'business-loan-emi-calculator',
};

export function pageWhatsAppMessage(pathname = '/') {
  const path = String(pathname).replace(/\/+$/, '') || '/';
  if (path === '/blog' || path.startsWith('/blog/')) return WHATSAPP_MESSAGES.blog;
  const context = CONTEXT_FOR_PATH[path];
  return context ? WHATSAPP_MESSAGES[context] : undefined;
}

// A blog post's button names the post, so 118 articles do not all arrive as
// the same "I was reading an article" line.
export function blogPostWhatsAppMessage(title) {
  return title
    ? `Hi, I read "${title}" on takkada.com and want to know how Takkada handles this with my Tally.`
    : WHATSAPP_MESSAGES.blog;
}
