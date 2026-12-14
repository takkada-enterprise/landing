// Feature landing pages — the content layer behind src/components/FeaturePage.jsx.
//
// One object in FEATURE_PAGES is one live page. Adding an object registers the
// route, the sitemap entry, the llms.txt line and the footer "Features" link,
// because src/data/siteMetadata.js spreads `featureRouteMetadata` and
// src/routes/index.jsx builds its elements from this same array.
//
// Two follow-ups, both test-enforced, so a new page is three edits and not one:
//   - `node scripts/generate-llms-txt.mjs` refreshes the committed
//     public/llms.txt.
//   - src/data/featureGroups.js needs the slug in a group and a one-line blurb,
//     or the page is absent from the /features hub. features-hub.test.jsx names
//     the omission; nothing else will.
// Folding `group` and `blurb` onto the page object would restore the
// one-object-registers-everything property. It was left out of the hub change
// because it means editing all 26 objects across four files, and the tests fail
// loudly enough in the meantime.
//
// This file must stay JSX-free and import-free of React. The sitemap and
// llms.txt generators load it through Node ESM (same constraint that governs
// siteMetadata.js). Icons are therefore named as strings and resolved to
// lucide components inside FeaturePage.jsx.
//
// Claims discipline: every capability sentence here traces to the operator-
// approved product deck (pitch-deck/takkada-product-deck-2026-08.html) or to
// the verified competitor grid (pitch-deck/competitor-analysis-2026-08.md).
// Rupee figures are never written here. `planPointer.plan` names a plan and
// FeaturePage derives the price through planPricing() so the rate card cannot
// drift out of a landing page (CLAUDE.md §3).

/**
 * @typedef {object} FeaturePage
 * @property {string} slug                     URL path without the leading slash
 * @property {string} searchPhrase             the exact query the page targets; must appear in h1 and title
 * @property {string} overline                 small uppercase label above the h1
 * @property {string} headline                 the h1. Must contain searchPhrase verbatim.
 * @property {string} subheadline              one distributor-framed sentence under the h1
 * @property {string} answer                   the front-loaded answer block, 40-60 words
 * @property {string} waContext                analytics context passed to the WhatsApp/calendar CTAs
 * @property {string} waMessage                pre-filled WhatsApp message for that context
 * @property {{title: string, description: string}} seo
 * @property {{section: string, title: string, summary: string}} llms
 * @property {string} footerLabel              link text in the footer Features column
 * @property {{image: string, alt: string, width: number, height: number}} hero  the hero mockup; this page's LCP element
 * @property {string} author                   key into src/data/authors.js
 * @property {string} datePublished            ISO date
 * @property {string} updated                  ISO date; bump on a real edit (recency is a citation signal)
 * @property {string} walkthroughHeading
 * @property {Array<{icon: string, title: string, body: string, image?: string, alt?: string, width?: number, height?: number}>} walkthrough
 * @property {{heading: string, othersLabel: string, takkadaLabel?: string, rows: Array<{feature: string, takkada: string, others: string}>, disclaimer: string}} comparison
 * @property {{heading: string, cases: Array<{who: string, today: string, with: string}>, stops: string[]}} [useCases]  Who it's for: three situations, today vs with Takkada, and the work that stops
 * @property {{plan: string, note: string}} planPointer
 * @property {Array<{q: string, a: string}>} faqs
 * @property {Array<{slug: string, title: string}>} relatedPosts
 * @property {number} priority                 sitemap priority
 */

// Why relatedPosts carries the title instead of looking it up: src/lib/blogPosts.js
// uses an eager import.meta.glob over content/blog/*.md, so importing it here
// would compile all 170 posts into the feature-page chunk and undo the bundle
// split that took homepage LCP from 3.1s to 2.4s. The titles are duplicated on
// purpose and pinned by src/data/__tests__/feature-pages.test.js, which reads
// the real frontmatter off disk and fails on a drifted title or a dead slug.

// The extension is load-bearing. siteMetadata.js and the sitemap / llms.txt
// generators load this module through Node ESM, which does not resolve
// extensionless specifiers.
import { screen } from './screens.js';
import { SECOND_BATCH } from './featurePagesSecondBatch.js';
import { ALTERNATIVES } from './featurePagesAlternatives.js';
import { PERSONAS } from './featurePagesPersonas.js';
import { SCHEMES_DISCOUNT } from './featurePagesSchemesDiscount.js';
import { BARCODE } from './featurePagesBarcode.js';
import { AI_AGENT } from './featurePagesAiAgent.js';
import { ROUND_THREE } from './featurePagesRoundThree.js';
import { HRMS_PAGES } from './featurePagesHrms.js';
import { STOCK_COUNT_PAGES } from './featurePagesStockCount.js';
import { CUSTOM_FIELDS_PAGES } from './featurePagesCustomFields.js';
import { REPORTS_PAGES } from './featurePagesReports.js';

/** @type {FeaturePage[]} */
const FIRST_BATCH = [
  {
    slug: 'salesman-app-tally',
    searchPhrase: 'Salesman app for Tally',
    overline: 'TEAM SALES',
    headline: 'Manage your sales team and orders directly from their phones.',
    // Frames the distributor's day, not the product. The capability list is the
    // answer block's job, and saying it twice made the hero read as filler.
    subheadline:
      'Give your salesmen an easy way to manage customer visits, check product details and place orders while on the go. Keep sales activity connected with your Tally data.',
    answerPoints: [
      'Access customer and product details on the go',
      'Create and submit sales orders from the app',
      'Check product rates and availability',
      'Keep sales activities connected with Tally',
    ],
    // Front-loaded answer, 55 words. This is the passage an AI-search engine
    // lifts, so it is entity-first by design and answers the query in the
    // opening sentence. The hero copy above it stays distributor-first
    // (CLAUDE.md §11).
    // 58 words. Beats and the dispatch load sheet joined the module on
    // 2026-08-11 (live on prod, both repos), so the answer carries them.
    answer:
      'Takkada is a salesman app for Tally. Your field team works fixed beats, checks in with geo-tagged photos, books orders against live stock, raises invoices, and collects by UPI, all from a phone. Orders total into a dispatch load sheet per route, and everything lands in your Tally as vouchers, with targets and commission worked out per salesman.',
    waContext: 'feature-salesman-app-tally',
    waMessage:
      'Hi, I have salesmen in the market and want their visits, orders and collections coming into my Tally. Can you show me how Takkada does it?',
    seo: {
      title: 'Salesman App for Tally | Field Sales on Mobile | Takkada',
      description:
        'Salesman app for Tally: beat routes, geo-tagged visit proof, orders on live stock, a dispatch load sheet per route, UPI collection, commission per salesman.',
    },
    llms: {
      section: 'Features',
      title: 'Salesman app for Tally',
      summary:
        'Field-sales module for distributors on Tally: dealers grouped into beats, each run on the weekdays you tick, by a different salesman on different days if you like, one-tap check-in, geo-tagged photo proof of every visit, orders against live stock, a dispatch load sheet per route with deliveries ticked off, invoicing and UPI collection from the shop, plus targets, commission and role-based access per salesman.',
    },
    footerLabel: 'Salesman app',
    // The hero mockup is this page's LCP element, so it renders eagerly at high
    // fetch priority and its bytes are pinned in scripts/checkImageBudgets.mjs.
    // A real Guwahati storefront with the coordinates and timestamp on it does
    // more for trust than any diagram of the feature (CLAUDE.md craft rule 4).
    hero: { screen: 'field-visits' },
    author: 'founder',
    datePublished: '2026-08-08',
    // 2026-11-10: beats became day-wise (Team Sales, claims B1, B2, B5):
    // weekdays per beat and a salesman per day. Holiday-aware routes, date
    // overrides and route optimisation are not claimed.
    updated: '2026-11-10',
    // No `walkthrough` on this page, on purpose (2026-08-12). It used to carry
    // an 8-card grid AND the tour below, which narrated the same day twice and
    // read as two competing stories. The grid's bottom-cropped phones also sat
    // at eight different heights because each card cropped after a
    // variable-length paragraph. The tour is now the page's only story and it
    // runs the whole day in order. FeaturePage renders the grid section only
    // when `walkthrough` is non-empty, so the other 26 pages are untouched.
    //
    // Scroll-driven tour: one salesman's day, morning to night, six stations.
    // The reader's scroll advances the stations (no timer), and every
    // screenshot is an already-shipped sanitised mockup.
    tour: {
      overline: 'One day on a beat',
      heading: 'One day on a beat, from the first shop to the last rupee.',
      intro:
        'Follow one salesman through his day. Every screen here is what he sees in the market, and every entry lands in your Tally while he is still standing at the shop.',
      stations: [
        {
          title: 'Nine in the morning, he opens his beat',
          body:
            'Your dealers sit in beats, the fixed routes your market already runs on, with a salesman on each day it runs. He opens the app and today’s shops are already listed for him.',
          screen: 'beats',
        },
        {
          title: 'He checks in, and the visit proves itself',
          body:
            'One tap marks the visit with the time and the place, and it carries a geo-tagged, time-stamped photo. The shop front, the shelf, the stock lying in the corner. Nothing to argue about at month end.',
          screen: 'field-visits',
        },
        {
          title: 'The order is booked against live stock',
          body:
            'Live stock sits next to every item, so nobody promises what the godown does not have. It lands in your Tally as a sales order the moment he saves it, with the pending quantity tracked until it ships.',
          screen: 'godown-stock',
        },
        {
          title: 'The godown loads the van from one sheet',
          body:
            'The orders booked on a route total themselves into one load sheet. So many bags, so many crates, then the same list dealer by dealer. As the van empties, deliveries get ticked off against each shop.',
          screen: 'van-loading',
        },
        {
          title: 'The invoice reaches the retailer on WhatsApp',
          body:
            'The invoice posts with items, GST and your Tally number series. The PDF and a Pay now link reach the retailer before your salesman leaves the shop, and the UPI receipt matches itself against that bill.',
          screenshot: '/assets/screenshots/whatsapp-dispatch-mockup.webp',
          screenshotAlt: 'WhatsApp chat with a Takkada invoice PDF and a Pay now link',
        },
        {
          title: 'By night you already know how the day went',
          body:
            'Visits, orders and collections per salesman as they land, with monthly targets and commission worked out from what actually got billed and collected. The evening call asking everyone what they did stops being necessary.',
          screen: 'salesman-summary',
        },
      ],
      // RBAC is not a station: it has no hour in the day, and dropping it into
      // the timeline is exactly the "everything at random" feel this refactor
      // removes. It keeps its FAQ answer and its comparison row.
      footnote:
        'View and create rights are set per register, per person. You can restrict which ledgers and which stock groups a salesman sees, so the field team works without your whole book being open to them.',
    },
    // The exported Team Sales sheet (Ronak, 2026-09-20 15:10): the one page
    // an owner actually forwards. Registry slug, same file the homepage's
    // Tally stop enlarges; capture #8 of plan 2026-09-20-001 replaces it once
    // the demo receipts carry names.
    sheet: {
      screen: 'sheet-salesman',
      overline: 'THE SHEET',
      heading: 'Salesman-wise sales, invoices and collections, exported',
      body: 'Team Sales exports one sheet for any period: each member with the invoices raised, the sales they add up to, the receipts logged, the amount collected and the commission earned. Send it to the accountant or open it in Excel, and the month-end argument starts from one number.',
    },
    comparison: {
      heading: 'What changes once the order leaves the shop',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'Voucher types your team can raise from the phone',
          takkada: '13, including credit and debit notes, contra and stock journal',
          others: 'A narrower set, typically built around sales and orders',
        },
        {
          feature: 'Collecting the money on the same visit',
          takkada: 'UPI link on every invoice at 0% MDR, no transaction cap, no monthly fee',
          others: 'Reminders, without a zero-MDR collection option',
        },
        {
          // "close" was here and it was wrong. The e-way bill closure facility
          // is not in force: GSTN Advisory No. 668 of 29 July 2026 put it in
          // abeyance until further notice, so no app can offer it, ours
          // included. Our own content/blog/e-way-bill-closure-rule-2026.md has
          // said so since 2026-08-04. Cancellation is real and code-verified
          // (cancel-gst-compliance Edge Function, gated by
          // einvoice_ewaybill_mobile), so that is what we claim.
          feature: 'E-invoice and e-way bill from the phone',
          takkada: 'Generate and cancel, both written back into Tally',
          others: 'Generate only',
        },
        {
          feature: 'Entering a purchase bill or a handwritten order from a photo',
          takkada: 'Photograph it and check the lines before it posts',
          others: 'Not offered',
        },
        {
          feature: 'How the licence is counted',
          takkada: 'Per business',
          others: 'Often per device, so every extra phone costs again',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Pro',
      note: 'Role-based access comes with every plan. Team Sales and field visit check-in are part of the Pro plan.',
    },
    faqs: [
      {
        q: 'What does a salesman app for Tally actually do?',
        a: 'It gives your field team the parts of Tally they need in the market and writes their work back into your books. A salesman checks in at a shop, sees the party ledger and live stock, books an order or raises an invoice, takes a UPI payment, and captures a geo-tagged photo of the visit. Each of those becomes a voucher in your Tally, so nobody re-enters the day in the evening.',
      },
      {
        q: 'Does the salesman need Tally installed on his phone?',
        a: 'No. Tally stays on your machine in the office and stays the system of record. A connector on that machine syncs with the Takkada app, so your salesman carries only the app on an ordinary Android or iPhone. He never opens Tally, and he never gets a Tally licence of his own.',
      },
      {
        q: 'Can I stop a salesman from seeing my whole ledger?',
        a: 'Yes. View and create rights are set per register and per person, and you can restrict which ledgers and which stock groups a user sees. A salesman can be given his own parties and the registers he needs to work, while purchase costs, other salesmen’s parties and the rest of the book stay out of his view.',
      },
      {
        q: 'Can I set up beats or routes for my salesmen?',
        a: 'Yes. You group your dealers into beats, the fixed routes your market already runs on, tick the weekdays each beat runs and pick who runs it each day, so the same beat can go to a different salesman on Tuesday. A beat with no days ticked runs every day. On the dispatch side, the orders booked on a route total into one load sheet for the godown, item by item and then dealer by dealer, and deliveries are ticked off as the van empties.',
      },
      {
        q: 'What happens to the order the salesman books at the shop?',
        a: 'It becomes a sales order in your Tally against the right party and the right items, with the pending quantity tracked until it ships. When you convert it to an invoice, the retailer gets the PDF and a payment link on WhatsApp, and the receipt reconciles itself against that invoice once they pay.',
      },
      {
        q: 'Does it work when the shop has no network?',
        a: 'Visit check-in and check-out are saved on the phone without signal and upload when signal returns. Creating an order, invoice or receipt needs a working data connection. On ordinary 4G in a market street it works normally. In a dead-signal pocket the salesman has to move to where there is signal before an order, invoice or receipt goes through.',
      },
      {
        q: 'How does commission get calculated?',
        a: 'Each salesman carries a monthly target, and progress updates as invoices and collections come in against his name. Commission is worked out per salesman from that same data, so the figure you pay comes from what was actually billed and collected rather than from a separate spreadsheet someone maintains.',
      },
    ],
    relatedPosts: [
      {
        slug: 'salesman-app-tally-india',
        title: 'What Field Teams Actually Need From a Tally App in India',
      },
      {
        slug: 'salesman-visit-tracking-photo-proof',
        title: 'Salesman Visit Tracking App: What Actually Proves He Went',
      },
      {
        slug: 'restrict-salesman-access-tally',
        title: 'How to Restrict Salesman Access in Tally Without Locking Him Out of His Job',
      },
      {
        slug: 'salesman-order-to-tally-without-reentry',
        title: 'Salesman Order Taking Without Re-Entry: Punch It Once, Into Tally',
      },
      {
        slug: 'beat-plan-kya-hota-hai',
        title: 'Beat Plan Kya Hota Hai: Distributor Ke Liye Din-Wise Route Plan',
      },
    ],
    priority: 0.9,
  },

  {
    slug: 'payment-collection-tally',
    searchPhrase: 'Payment collection on Tally',
    overline: 'PAYMENT COLLECTION',
    headline: 'Collect customer payments faster with easy payment options.',
    subheadline:
      'Make it easier for customers to clear their outstanding dues. Share payment details and track collections to stay updated on the money received.',
    answerPoints: [
      'Share payment requests with customers',
      'Make it easier for customers to pay outstanding dues',
      'Track received and pending payments',
      'Keep payment records updated in Tally',
    ],
    // 46 words. Carries the locked pricing sentence verbatim.
    answer:
      'Takkada adds payment collection on Tally without changing how you bill. Every invoice carries a UPI link at 0% MDR on UPI collections, no transaction cap, no monthly fee. The retailer pays from WhatsApp, and the receipt posts itself against the right invoice in your Tally.',
    waContext: 'feature-payment-collection-tally',
    waMessage:
      'Hi, I want to collect payments against my Tally invoices on UPI and have the receipts match themselves. Can you show me how the collection side works?',
    seo: {
      title: 'Payment Collection on Tally | 0% MDR UPI | Takkada',
      description:
        'Payment collection on Tally with a UPI link on every invoice at 0% MDR, no transaction cap and no monthly fee. Receipts match themselves back to the bill.',
    },
    llms: {
      section: 'Features',
      title: 'Payment collection on Tally',
      summary:
        'UPI collection for distributors running Tally: a payment link on every invoice and inside every reminder at 0% MDR with no transaction cap, money landing straight in the business bank account, and receipts auto-matched against the invoices they settle, including one payment split across several bills.',
    },
    footerLabel: 'Payment collection',
    hero: { screen: 'settlements' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-08-08',
    walkthroughHeading: 'One bill, paid and reconciled',
    walkthrough: [
      {
        icon: 'Link2',
        title: 'The pay link rides on the invoice',
        body:
          'Every invoice you raise carries its own UPI link for the exact amount. Nothing to generate on the side, nothing to paste into a chat.',
        screen: 'invoice-summary-send',
      },
      {
        icon: 'Send',
        title: 'It reaches him where he already reads',
        body:
          'The invoice PDF and the link go out on WhatsApp. He pays from the same message, on the UPI app already on his phone, without an account on anything of ours.',
        image: '/assets/screenshots/whatsapp-dispatch-mockup.webp',
        alt: 'Invoice PDF and payment link delivered to a retailer on WhatsApp',
        width: 600,
        height: 1243,
      },
      {
        icon: 'Wallet',
        title: 'The money goes to your bank, not a wallet',
        body:
          'Collections settle into your own current account. You are not withdrawing from a balance held somewhere else, and there is no cut taken out of the rupees on the way.',
        screen: 'settlements',
      },
      {
        icon: 'BookOpen',
        title: 'The receipt finds its own invoice',
        body:
          'The entry posts into Tally against the bill it settles. When one payment covers three invoices it splits across all three, so the party ledger is right without anyone matching it in the evening.',
        screen: 'party-detail',
      },
    ],
    comparison: {
      heading: 'What collecting actually costs you',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'What you pay on the money collected',
          takkada: '0% MDR on UPI collections, no transaction cap, no monthly fee',
          others: 'A percentage of every rupee, or a gateway plan on top of the app',
        },
        {
          feature: 'Where the payment link lives',
          takkada: 'On the invoice itself, and inside every reminder',
          others: 'A link you generate separately and paste into the chat',
        },
        {
          feature: 'Where the money lands',
          takkada: 'Your own current account',
          others: 'Often a held balance you withdraw from',
        },
        {
          feature: 'After the retailer pays',
          takkada: 'The receipt posts against that invoice in Tally on its own',
          others: 'You match it by hand at the end of the day',
        },
        {
          feature: 'One payment covering several bills',
          takkada: 'Splits across the invoices it settles',
          others: 'Lands as a single amount somebody has to allocate',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'UPI payment collection is an add-on that works on every plan, including Growth. You do not have to move up a tier to start collecting.',
    },
    faqs: [
      {
        q: 'What does 0% MDR actually mean for a distributor?',
        a: 'It means the amount your retailer pays is the amount that reaches your bank. Card and gateway routes take a percentage of every transaction, which on a large receivable book adds up to real money over a year. UPI collection through Takkada carries 0% MDR on UPI collections, no transaction cap, and no monthly fee, so a large payment costs you the same as a small one.',
      },
      {
        q: 'Does the retailer need to install anything?',
        a: 'No. He gets a link on WhatsApp and pays from whichever UPI app is already on his phone. There is no account to create, no app to download, and no registration on our side. From his point of view it is the same two taps he already uses to pay anyone else.',
      },
      {
        q: 'How does a payment find the right invoice in Tally?',
        a: 'The link is raised against a specific bill, so the receipt already knows which invoice it belongs to and posts against it in Tally. When a retailer clears several bills with one transfer, the amount is split across the invoices it settles rather than sitting in the ledger as one unallocated lump for somebody to sort out later.',
      },
      {
        q: 'Where does the money actually go?',
        a: 'Straight into your own current account, the one your business already runs on. Takkada does not hold your collections in a balance that you then withdraw from, so there is no float sitting with anyone else and nothing extra to reconcile between a wallet and your bank.',
      },
      {
        q: 'What if a retailer pays by cash or a direct bank transfer instead?',
        a: 'That still works the way it always has. You record the receipt in the app or in Tally and it behaves like any other entry. The collection link is there for the retailers who would rather pay from their phone, and it does not force everyone onto one method.',
      },
    ],
    relatedPosts: [
      {
        slug: 'payment-collection-app-for-distributors-india',
        title: 'Payment Collection App for Distributors India: The 2026 Reality',
      },
      {
        slug: 'nil-mdr-upi-collection-on-tally-invoices',
        title: 'Nil MDR UPI Collection on Tally Invoices',
      },
      {
        slug: 'collect-payment-against-tally-invoice-whatsapp',
        title: 'Collect Payment Against Tally Invoice on WhatsApp',
      },
      {
        slug: 'how-to-split-upi-payment-across-tally-invoices',
        title: 'How to Split One UPI Payment Across Multiple Tally Invoices',
      },
    ],
    priority: 0.9,
  },

  {
    slug: 'payment-reminder-tally',
    searchPhrase: 'Payment reminder from Tally',
    overline: 'SMART REMINDERS',
    headline: 'Remind customers about pending payments directly from your phone.',
    subheadline:
      'Keep track of outstanding payments and send reminders to customers without making repeated calls. Help customers remember their dues and follow up on payments more easily.',
    answerPoints: [
      'View pending and overdue customer payments',
      'Send payment reminders directly from your phone',
      'Share outstanding balance details with customers',
      'Follow up on pending payments more easily',
    ],
    // 46 words.
    answer:
      'A payment reminder from Tally goes out on your own WhatsApp number, on a schedule you set. Pre-due nudges before the date, firmer ones after it, each carrying the invoice and the ledger. Per-party caps stop the same retailer being messaged twice in one day.',
    waContext: 'feature-payment-reminder-tally',
    waMessage:
      'Hi, I want automatic WhatsApp payment reminders going out against my Tally outstanding. Can you show me how the schedules and the caps work?',
    seo: {
      title: 'Payment Reminder From Tally on WhatsApp | Takkada',
      description:
        'Automatic payment reminders from Tally on WhatsApp. Pre-due and post-due schedules, per-party caps, the invoice and ledger attached, and a pay link inside.',
    },
    llms: {
      section: 'Features',
      title: 'Payment reminders from Tally',
      summary:
        'Automated WhatsApp payment reminders, from Takkada\'s number or from your own WhatsApp number (a paid add-on), driven by live Tally outstanding: schedules that fire before and after the due date, message caps per party so nobody is spammed, the invoice PDF and ledger statement attached, and a 0% MDR pay link inside the reminder itself.',
    },
    footerLabel: 'Payment reminders',
    hero: { screen: 'reminders' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-08-08',
    walkthroughHeading: 'Set it once, then stop chasing',
    walkthrough: [
      {
        icon: 'CalendarClock',
        title: 'You set the cadence, not the messages',
        body:
          'Decide how many days before the due date the first nudge goes, and how often one follows after. The app picks the wording for where that bill stands, so nobody is drafting anything.',
        screen: 'reminder-schedule',
      },
      {
        icon: 'MessageCircle',
        title: 'It arrives on WhatsApp with the proof attached',
        body:
          'The retailer gets the invoice PDF and his ledger in the same message, so the reply is not "kaunsa bill". A payment link sits in it too, which turns the reminder into the place he pays.',
        image: '/assets/screenshots/whatsapp-dispatch-mockup.webp',
        alt: 'A WhatsApp reminder carrying the invoice PDF and a payment link',
        width: 600,
        height: 1243,
      },
      {
        icon: 'ShieldCheck',
        title: 'Caps keep it from becoming spam',
        body:
          'A limit per party per day, and parties you can hold back entirely. Your biggest retailer does not get four messages because four of his bills came due together.',
        screen: 'reminders',
      },
      {
        icon: 'CheckCheck',
        title: 'It stops on its own when he pays',
        body:
          'The reminder run reads live outstanding from your books, so a bill that got settled drops out of the next cycle. Nobody is chasing money that already came in.',
        screen: 'settlements',
      },
    ],
    comparison: {
      heading: 'What separates a reminder that collects',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'When reminders go out',
          takkada: 'Before the due date and after it, on a schedule you set',
          others: 'Usually only once a bill is already overdue',
        },
        {
          feature: 'What is in the message',
          takkada: 'Invoice PDF, ledger statement and a pay link',
          others: 'A text line with the amount',
        },
        {
          feature: 'Protection against over-messaging',
          takkada: 'A cap per party per day, and parties you can hold back',
          others: 'One message per open bill',
        },
        {
          feature: 'Paying from the reminder itself',
          takkada: 'Yes, at 0% MDR on UPI collections',
          others: 'No link, or a link with a cut taken from it',
        },
        {
          feature: 'Stopping once the bill is paid',
          takkada: 'Reads live outstanding, so a settled bill drops out',
          others: 'Depends on someone updating the list',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'Sharing ledgers, invoices and reminders by hand is free on every plan. Automatic WhatsApp reminders and invoices need the Own WhatsApp number add-on on either plan.',
    },
    faqs: [
      {
        q: 'Do reminders go from my own WhatsApp number?',
        a: 'Yes, with your own WhatsApp Business number, a paid add-on, so ask your partner for it. Without it, automatic reminders go out from Takkada\'s WhatsApp number, and you can still share a ledger or invoice by hand from your phone, free.',
      },
      {
        q: 'How do I stop a good customer from being pestered?',
        a: 'Two ways. A cap limits how many messages one party can receive in a day no matter how many of his bills came due together, and you can hold specific parties back from the automatic run entirely. For those you keep the manual send, which is two taps when you decide the moment is right.',
      },
      {
        q: 'What does the retailer actually receive?',
        a: 'A WhatsApp message naming the invoice and the amount, with the invoice PDF and his ledger statement attached, and a payment link he can pay from immediately. Having the ledger in the same message removes the usual round of him asking which bill you mean and you digging out a statement.',
      },
      {
        q: 'Will it keep chasing someone who has already paid?',
        a: 'No. Each run reads current outstanding from your books rather than a list somebody maintained by hand, so an invoice that has been settled is simply not in the next cycle. This is the failure that makes distributors switch reminders off, and it is the reason the schedule is driven off live balances.',
      },
      {
        q: 'Can I send a reminder myself instead of waiting for the schedule?',
        a: 'Yes. Open the party, tap send, and the same message goes out with the invoice and ledger attached. Distributors normally run the automatic schedule for the whole book and use the manual send for the handful of parties where they want to pick the timing themselves.',
      },
    ],
    relatedPosts: [
      {
        slug: 'automate-payment-reminders-tally',
        title: 'How to Automate Payment Reminders in Tally (Smart Reminders)',
      },
      {
        slug: 'how-to-send-payment-reminder-from-tally-whatsapp',
        title: 'How to Send a Payment Reminder From Tally on WhatsApp',
      },
      {
        slug: 'scheduled-payment-reminders-tally',
        title: 'Scheduled Payment Reminders That Send Themselves',
      },
      {
        slug: 'whatsapp-payment-reminder-for-distributors',
        title: 'WhatsApp Payment Reminder for Distributors: A Cadence That Actually Collects',
      },
    ],
    priority: 0.9,
  },

  {
    slug: 'e-invoice-from-phone',
    searchPhrase: 'GST e-invoices',
    overline: 'E-INVOICING',
    headline: 'Generate GST e-invoices directly from Tally.',
    subheadline:
      'Create and generate GST-compliant e-invoices directly from your phone. Get the IRN and signed QR added instantly.',
    answerPoints: [
      'Generate single or bulk e-invoices',
      'Generate IRNs instantly',
      'Download and share invoice PDFs',
      'Cancel and re-issue e-invoices within 24 hours',
      'Access GSTR-1 and GSTR-2 reports',
    ],
    // 50 words.
    answer:
      'You can generate GST e-invoices from your phone, and the IRN with its signed QR comes back onto the same Tally voucher. No portal login, no desktop, no second entry. Cancel it from the app inside the government window when a buyer changes his mind, and Tally stays in step.',
    waContext: 'feature-e-invoice-from-phone',
    waMessage:
      'Hi, I want to generate e-invoices with IRN from my phone and have them written back into Tally. Can you show me how that works?',
    seo: {
      title: 'GST E-Invoices From Your Phone, Into Tally | Takkada',
      description:
        'Generate an e-invoice from the phone with IRN and signed QR, written back onto the same Tally voucher. No portal login, and cancel from the app in the window.',
    },
    llms: {
      section: 'Features',
      title: 'GST e-invoices from your phone',
      summary:
        'GST e-invoicing for Tally users from a mobile phone: IRN and signed QR generated without a portal login, written back onto the same Tally voucher rather than a duplicate, cancellation from the app inside the government window, and the finished invoice dispatched on WhatsApp.',
    },
    footerLabel: 'E-invoice from phone',
    // einvoice-eway.webp was the obvious hero and is deliberately not used:
    // it shows a real customer's party name and a real brand. Flagged for
    // removal from the homepage too, where it is currently live.
    hero: { screen: 'invoice-summary-send' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-10-31',
    walkthroughHeading: 'From the item lines to a signed IRN',
    walkthrough: [
      {
        icon: 'ListChecks',
        title: 'Raise the invoice where you are standing',
        body:
          'Party, items, quantity, rate and GST, in your own numbering series. It is a Tally voucher from the moment you save it, not a note you copy over later.',
        screen: 'godown-stock',
      },
      {
        icon: 'QrCode',
        title: 'The IRN and QR come back onto that voucher',
        body:
          'One tap sends it for registration and the IRN with its signed QR lands against the same invoice. No portal login, and no separate document to reconcile against the one in your books.',
        screen: 'invoice-summary-send',
      },
      {
        icon: 'FileCheck2',
        title: 'Your Tally shows one invoice, not two',
        body:
          'The registration details write back against the existing voucher. Your numbering, your formats and your ledgers stay exactly as they were, which is the part that usually breaks when e-invoicing is bolted on.',
        screen: 'party-detail',
      },
      {
        icon: 'Send',
        title: 'The buyer gets it before the truck moves',
        body:
          'The finished invoice goes out on WhatsApp with the QR on it, and a payment link alongside if you collect that way. He has the document while your salesman is still at the counter.',
        image: '/assets/screenshots/whatsapp-dispatch-mockup.webp',
        alt: 'Registered invoice PDF delivered to a buyer on WhatsApp',
        width: 600,
        height: 1243,
      },
    ],
    comparison: {
      heading: 'What happens after the IRN is generated',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'Generating the IRN from a phone',
          takkada: 'Yes, without a portal login',
          others: 'Sometimes, and usually only generation',
        },
        {
          feature: 'Cancelling an e-invoice from the phone',
          takkada: 'Yes, inside the government window',
          others: 'Back to the portal on a desktop',
        },
        {
          feature: 'How it lands in Tally',
          takkada: 'Written back onto the same voucher',
          others: 'Often a second document to match up',
        },
        {
          feature: 'Your invoice numbering series',
          takkada: 'Kept as it is',
          others: 'Sometimes replaced by the app’s own series',
        },
        {
          feature: 'Sending the registered invoice on',
          takkada: 'WhatsApp dispatch with a pay link on the same message',
          others: 'Download and forward it yourself',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'E-invoice with IRN and QR from the phone starts on the Growth plan (300/year free in Growth, 600/year free in Pro), together with e-way bills.',
    },
    faqs: [
      {
        q: 'Do I need the government portal login on my phone?',
        a: 'No. You register your credentials once during setup and after that the app talks to the invoice registration system for you. Your team raises the invoice and taps once, and nobody has to open the portal or remember a password that expires. The credentials stay with the business, not with whoever is holding the phone.',
      },
      {
        q: 'Does the IRN come back into Tally or do I re-enter it?',
        a: 'It writes back against the same voucher automatically. This matters more than it sounds, because the common failure with bolted-on e-invoicing is ending up with the registered document in one place and the accounting entry in another, and then someone reconciling the two at month end. Here there is only ever one invoice.',
      },
      {
        q: 'Can I cancel an e-invoice from the app?',
        a: 'Yes, within the window the government allows after generation, which is currently 24 hours for cancellation. You do it from the app rather than going back to a desktop and the portal, and the cancellation is reflected against the same voucher in Tally so your books and your filings do not drift apart.',
      },
      {
        q: 'Will it keep my own invoice numbering?',
        a: 'Yes. Your series, your prefixes and your formats stay exactly as they are in Tally, and the registration attaches to that invoice. Distributors who have been on the same numbering for years do not have to explain a new format to their buyers or their auditor.',
      },
      {
        q: 'What if my turnover has not crossed the e-invoicing threshold yet?',
        a: 'Then you simply do not use it, and everything else in the app works the same way. Distributors usually turn it on in the year they expect to cross the limit, so the workflow is already familiar to the team before it becomes mandatory rather than being learned in a hurry.',
      },
    ],
    relatedPosts: [
      {
        slug: 'e-invoice-on-phone-tally',
        title:
          'E-Invoice on Phone Tally: How Distributors Generate an IRN Without Going Back to the Office',
      },
      {
        slug: 'e-way-bill-with-e-invoice-auto-population',
        title: 'E-Way Bill Auto Generation With E-Invoice: What the IRN Actually Carries Across',
      },
      {
        slug: 'gst-compliance-on-mobile-for-distributors',
        title:
          "GST Compliance on Mobile for Distributors: What's Possible, What's Not, and Where Phones Beat Desktops",
      },
      {
        slug: 'tally-whatsapp-invoice-dispatch',
        title: 'Auto-Dispatching Invoices on WhatsApp from Tally: What It Is and What It Changes',
      },
    ],
    priority: 0.9,
  },

  {
    slug: 'e-way-bill-from-phone',
    searchPhrase: 'E-way bills from your phone',
    overline: 'E-WAY BILLS',
    headline: 'Generate e-way bills easily from your phone.',
    subheadline:
      'You can create e-way bills easily from your mobile with no extra portal login.',
    answerPoints: [
      'Generate e-way bills from existing invoices or challans',
      'Get party, item and distance details pre-filled',
      'Generate and download e-way bill PDFs',
      'Share bills on WhatsApp and cancel them from the app within the permitted time limit',
    ],
    // 45 words.
    answer:
      'E-way bills from your phone come off the invoice you just raised, with no portal login and no desktop. Vehicle and distance details are prefilled, the number writes back into Tally against the same voucher, and you can cancel from the app inside the government window.',
    waContext: 'feature-e-way-bill-from-phone',
    waMessage:
      'Hi, I want to generate e-way bills from my phone against my Tally invoices instead of doing it on the portal. Can you show me?',
    seo: {
      title: 'E-Way Bills From Your Phone, No Portal Login | Takkada',
      description:
        'Generate an e-way bill from the phone off the invoice you just raised. Distance prefilled, the number written back into Tally, cancellation from the app.',
    },
    llms: {
      section: 'Features',
      title: 'E-way bills from your phone',
      summary:
        'E-way bill generation for Tally users from a mobile phone: raised off the invoice with distance and vehicle details prefilled, no e-way bill portal login, the number written back onto the same Tally voucher, and cancellation from the app inside the government window.',
    },
    footerLabel: 'E-way bill from phone',
    hero: { screen: 'van-loading' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-10-31',
    walkthroughHeading: 'Gate pass to government document',
    walkthrough: [
      {
        icon: 'Truck',
        title: 'It starts from the dispatch you already made',
        body:
          'The invoice or the delivery challan is the source. Party, items and value are already there, so nobody is retyping a consignment into a second screen while a driver waits.',
        screen: 'dispatch-beats',
      },
      {
        icon: 'MapPin',
        title: 'Distance and vehicle come prefilled',
        body:
          'The distance between the two pin codes is worked out for you and the vehicle number is the one thing left to type. That is the part that usually sends someone back to a desk.',
        image: '/assets/screenshots/add-items-mockup.webp',
        alt: 'Consignment item lines with quantity and value that the e-way bill is raised against',
        width: 600,
        height: 1242,
      },
      {
        icon: 'FileCheck2',
        title: 'The number writes back into Tally',
        body:
          'The e-way bill number lands against the same voucher, alongside the IRN if the invoice was registered too. One document trail, not a folder of PDFs somebody matches later.',
        screen: 'invoice-summary-send',
      },
      {
        icon: 'Send',
        title: 'The paperwork travels with the goods',
        body:
          'Send it to the driver and the buyer on WhatsApp from the same screen. If it has to be cancelled, that happens from the app inside the window the government allows.',
        image: '/assets/screenshots/whatsapp-dispatch-mockup.webp',
        alt: 'Dispatch documents sent on WhatsApp from the app',
        width: 600,
        height: 1243,
      },
    ],
    comparison: {
      heading: 'What you can do without opening the portal',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'Generating the e-way bill from a phone',
          takkada: 'Yes, off the invoice or the challan',
          others: 'Sometimes, and usually generation only',
        },
        {
          feature: 'Cancelling one from the phone',
          takkada: 'Yes, inside the government window',
          others: 'Back to the portal on a desktop',
        },
        {
          feature: 'Distance between the pin codes',
          takkada: 'Worked out for you',
          others: 'Looked up and typed in',
        },
        {
          feature: 'Where the number ends up',
          takkada: 'On the same Tally voucher as the invoice',
          others: 'A separate record to match',
        },
        {
          feature: 'Raising it together with the e-invoice',
          takkada: 'Both off the same invoice, in one go',
          others: 'Two separate journeys',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'E-way bills from the phone start on the Growth plan (300/year free in Growth, 600/year free in Pro), together with e-invoicing.',
    },
    faqs: [
      {
        q: 'Can I close an e-way bill from the app?',
        a: 'No, and today no software can, because the facility is not in force. GSTN Advisory No. 668 dated 29 July 2026 put the proposed e-way bill closure facility in abeyance until further notice, so the 1 August 2026 date that many tax sites still carry did not happen. Generation, cancellation and extension work as they always have.',
      },
      {
        q: 'Do I need the e-way bill portal login on the phone?',
        a: 'No. Credentials are registered once during setup and the app talks to the system for you after that. Your dispatch team taps to generate rather than logging in, which is what lets the document be raised at the gate instead of by whoever is sitting at the office computer.',
      },
      {
        q: 'What happens if the vehicle changes after the bill is generated?',
        a: 'You update the vehicle details against the existing e-way bill, which is what the rules allow when a consignment is transferred to a different vehicle mid-journey. You do not have to cancel and start again, and the change is reflected against the same voucher in your books.',
      },
      {
        q: 'Does the e-way bill number reach Tally, or do I note it down?',
        a: 'It writes back against the same voucher automatically, next to the IRN when the invoice was registered as well. Distributors who used to keep a separate register of e-way bill numbers to survive an audit stop maintaining it, because the number is already sitting on the invoice it belongs to.',
      },
      {
        q: 'Can I raise the e-invoice and the e-way bill together?',
        a: 'Yes, both come off the same invoice in one pass, which is the sequence the government system expects when an IRN is involved. The details that carry across from the e-invoice do not have to be entered twice, and both numbers land against the same voucher in Tally.',
      },
    ],
    relatedPosts: [
      {
        slug: 'e-way-bill-on-phone',
        title: 'E-Way Bill on Phone: How Distributors Clear ₹50,000+ Shipments Without the Office',
      },
      {
        slug: 'e-way-bill-closure-rule-2026',
        title: 'E Way Bill Closure: What Is Paused and What to Get Ready For',
      },
      {
        slug: 'e-way-bill-expiry-extension-penalty',
        title: 'E-Way Bill Expired Penalty: The Law, the 8-Hour Window and What to Do',
      },
      {
        slug: 'e-way-bill-180-day-rule',
        title: 'E Way Bill 180 Days Rule: The Two Deadlines That Stop a Late Dispatch',
      },
    ],
    priority: 0.9,
  },

  {
    // Rebuilt 2026-11-10 as the showcase of the reports added since September
    // (the four spokes live in featurePagesReports.js). Claims trace to
    // docs/seo/feature-pages-reports/tally-reports-on-mobile-claims.md. The
    // comparison rows are unchanged from 2026-08-08.
    slug: 'tally-reports-on-mobile',
    searchPhrase: 'Tally reports on mobile',
    overline: 'REPORTS',
    headline: 'Your Tally reports on the phone, grouped by the question you are asking.',
    subheadline:
      'Since September the Reports tab has grown from registers into answers: what each item sold and to whom, which items are slipping, which customers stopped buying, what went out below cost, which stock groups are falling and what each invoice made. All of it from your Tally, as of the last sync, on the phone and the web app.',
    answerPoints: [
      'Sales, Customers & orders, Purchase, Stock, Money and Accounts, with a Find box',
      'Item sales grouped by customer, stock group or month in one tap',
      'Question cards: slipping items, vanished customers, selling below cost',
      'Cost and margin on each invoice line, for the people you allow',
    ],
    // 55 words.
    answer:
      'Tally reports on mobile means the reports you open in Tally, read on your phone from the books Takkada syncs. The Reports tab groups them by question: Sales, Customers & orders, Purchase, Stock, Money and Accounts. New since September: Sales by Item, Insights, Sales Comparison, Customers waiting, the stock ledger and margin on each invoice.',
    waContext: 'feature-tally-reports-on-mobile',
    waMessage:
      'Hi, I want to read my Tally reports on my phone instead of waiting to get to the office. Can you show me which reports are covered?',
    seo: {
      title: 'Tally Reports on Mobile: Item, Profit and Stock Reports',
      description:
        'Tally reports on mobile: Sales by Item, Insights, Sales Comparison, margin on each invoice and the stock ledger, grouped by the question you are asking.',
    },
    llms: {
      section: 'Features',
      title: 'Tally reports on mobile',
      // "Over twenty": the Reports tab shows 17 tiles to everyone (2026-11-10,
      // reports_hub_screen.dart on app main 73ac89bbd); the registers, the
      // Insights lists, godown stock and the stock ledger take it past twenty.
      summary:
        "Over twenty reports from a business's Tally books on the phone and web app, grouped by the question asked: Sales, Customers & orders, Purchase, Stock, Money and Accounts, with a Find box on the phone. Added September to November 2026 and on for every company: Sales by Item and Purchases by Item with one-tap grouping, the Insights cards (slipping items, vanished customers, selling below cost, what's carrying me, cost creep, over-buying, supplier rate gap, dead stock), Sales Comparison by stock group, cost and margin on each sales invoice, Customers waiting, the stock ledger (PDF laid out like Tally's stock item register, or Excel), godown stock by item, group or category, Excel and PDF export of every register, and Monthly P&L & Balance Sheet with each month's closing stock. Also receivables and payables by age, trial balance, P&L, balance sheet and daybook. Each report can be shared as PDF or Excel. Sales by Item takes customer returns (credit notes) off and shows them in a Returns column; cost on the invoice is the item's cost for that financial year as the company's Tally values it.",
    },
    footerLabel: 'Reports on mobile',
    // reports-screen.webp is the more literal hero but its purchase, payments
    // and note tiles all read zero on that capture, which makes a page about
    // twenty reports look like an empty product. The sales register carries
    // real volume and no identifying name, so it leads instead.
    hero: { screen: 'reports-hub-doors' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-11-10',
    useCases: {
      heading: 'Made for owners who read the business from the phone',
      cases: [
        {
          who: 'A distributor on Monday morning before the purchase order',
          today: 'Opens the stock summary and the sales register and compares them by eye.',
          with: 'Reads the purchase Insights for items that cost more than last time and stock with no sale in 60 days.',
        },
        {
          who: 'An owner whose salesman says a shop has gone quiet',
          today: "Searches the customer's ledger for the last bill of each item.",
          with: 'Opens Vanished customers and sends that shop a ready message from their own WhatsApp.',
        },
        {
          who: 'A partner asked by the CA for an item\'s stock register',
          today: 'Waits to reach the office computer to export it.',
          with: "Opens the item's stock ledger on the phone and shares the PDF laid out like Tally's register.",
        },
      ],
      stops: [
        'Exporting registers to Excel to sort them',
        'Scanning profit columns for minus signs',
        'Comparing two months of a group by hand',
        'Waiting for the office computer to send a report',
      ],
    },
    walkthroughHeading: 'From the question to the voucher',
    walkthrough: [
      {
        icon: 'LayoutGrid',
        title: 'Reports grouped by the question',
        body:
          'Sales, Customers & orders, Purchase, Stock, Money and Accounts, each with one line on what it answers. On the phone, type in Find to jump straight to a report.',
        screen: 'reports-hub-doors',
      },
      {
        icon: 'BarChart3',
        title: 'Who bought what, grouped in one tap',
        body:
          "Sales by Item by item, stock group, customer or month, then an item's customers at their average price. Customer returns (credit notes) are taken off and shown in a Returns column.",
        screen: 'sales-by-item-grouped',
      },
      {
        icon: 'Target',
        title: 'Questions answered before the table',
        body:
          'Slipping items, vanished customers, selling below cost and the few items that make 80% of sales, plus four cards on the buying side.',
        screen: 'insights-sales',
      },
      {
        icon: 'Activity',
        title: 'Which stock groups are falling',
        body:
          'Sales Comparison, month by month or quarter by quarter, biggest drop first, with the change in percent.',
        screen: 'sales-comparison',
      },
      {
        icon: 'Wallet',
        title: 'What each invoice made',
        body:
          "Cost and margin on every line of a saved sales invoice, once the owner turns on Show margin on invoice. Cost is the item's cost for that financial year as your Tally values it.",
        screen: 'invoice-margin',
      },
      {
        icon: 'BookOpen',
        title: "An item's stock ledger",
        body:
          "Every voucher that moved it, opening and closing, all godowns or one, and its batches on the end date. Download a PDF laid out like Tally's stock item register, or Excel.",
        screen: 'stock-ledger',
      },
      {
        icon: 'Share2',
        title: 'Any report, out',
        body:
          "Every register to Excel or PDF, onto WhatsApp or email from the phone's share sheet.",
        screen: 'report-export',
      },
    ],
    // Every report there is a screen of (Ronak, 2026-09-20), the twelve added
    // since September first (2026-11-10, drawn screens until a demo capture).
    gallery: {
      overline: 'THE REPORTS',
      heading: 'Every report on the phone, the new ones first',
      intro: 'The first twelve were added between September and November 2026. Tap any figure in the app and it opens into the vouchers behind it.',
      items: [
        { screen: 'reports-hub-doors', title: 'Reports by question', body: 'Six doors and a Find box. Open the one that matches what you are asking.' },
        { screen: 'sales-by-item-grouped', title: 'Grouped item sales', body: 'Item, group, customer or month in one tap. Open it before a scheme review.' },
        { screen: 'sales-by-item-customers', title: 'Who bought each item', body: 'Every customer of one item at their average price. Use it before a rate revision.' },
        { screen: 'insights-sales', title: 'Sales insights', body: 'Slipping items, vanished customers, below-cost sales and the items that make 80%.' },
        { screen: 'insights-vanished', title: 'Vanished customers', body: 'Bought an item last period, none of it this period. Message each from your own WhatsApp.' },
        { screen: 'insights-below-cost', title: 'Selling below cost', body: 'Items sold under purchase price, and the amount given away. Check it weekly.' },
        { screen: 'insights-purchase', title: 'Purchase insights', body: 'Cost creep, over-buying, supplier rate gaps and dead stock. Read it before ordering.' },
        { screen: 'sales-comparison', title: 'Sales Comparison', body: 'Stock groups month by month, biggest drop first. Open it for the month-end review.' },
        { screen: 'invoice-margin', title: 'Margin on each invoice', body: 'Cost and margin on every line of a saved invoice, for the people you allow.' },
        { screen: 'customers-waiting', title: 'Customers waiting', body: 'Item by item, who has a pending sales order, against the stock you hold.' },
        { screen: 'stock-ledger', title: 'Stock ledger', body: "Every voucher that moved an item, by godown, laid out like Tally's register." },
        { screen: 'monthly-pl-bs', title: 'Month-by-month P&L', body: "Twelve months side by side, with each month's closing stock in its profit." },
        { screen: 'total-fy', title: 'This financial year', body: 'Sales, receipts, purchase, payments, credit and debit notes, one figure each.' },
        { screen: 'sales-analytics', title: 'Sales analytics', body: 'The monthly trend for the year and how much of it sits with your top customers.' },
        { screen: 'sales-by-item', title: 'Item sales by period', body: 'Quantity, amount, average price and the spread against purchase, by month, quarter or year.' },
        { screen: 'customer-analytics', title: 'Went quiet', body: 'Customers who stopped ordering, the value at risk, and how long each has been silent.' },
        { screen: 'purchase-analytics', title: 'Purchase analytics', body: 'The monthly purchase trend and how concentrated your spend is across suppliers.' },
        { screen: 'purchases-by-item', title: 'Purchases by item', body: 'Quantity bought, amount, average cost and the spread against your selling price.' },
        { screen: 'receivables-report', title: "A party's receivables", body: 'Total due in ageing buckets, the open bills, and Share PDF or Send on WhatsApp.' },
        { screen: 'collections-outstanding', title: 'Outstanding by party', body: "Every party's dues by age, with the collector assigned to each." },
        { screen: 'payment-behaviour', title: 'Payment behaviour', body: 'What was collected this year and how many days each customer takes to pay.' },
        { screen: 'godown-list', title: 'Stock by godown', body: 'Item count, value and quantity per godown, as on any date.' },
        { screen: 'godown-items', title: "One godown's items", body: "Each item in a godown with its quantity and value at today's rate." },
        { screen: 'report-export', title: 'Any report, out', body: 'Excel or PDF from the report itself, onto WhatsApp or email.' },
      ],
    },
    comparison: {
      heading: 'What you can actually read on the phone',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'How many reports',
          takkada: 'Over twenty, including trial balance and profit',
          others: 'A shorter list built around outstanding',
        },
        {
          feature: 'Drilling from a total to the voucher',
          takkada: 'Month to invoice to line item',
          others: 'Usually a summary you cannot open further',
        },
        {
          feature: 'Reading them when the Tally machine is off',
          takkada: 'Yes, the last synced position stays readable',
          others: 'Often needs the office computer running',
        },
        {
          feature: 'Sending a report onward',
          takkada: 'PDF or Excel on WhatsApp from the report itself',
          others: 'Export from the desktop and mail it',
        },
        {
          feature: 'More than one company',
          takkada: 'Unlimited companies on every plan',
          others: 'Frequently one company per licence',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'Reports are in every plan, starting with Growth, and unlimited companies come with it.',
    },
    faqs: [
      {
        q: 'Which Tally reports can I actually read on my phone?',
        a: "The Reports tab has six doors. Sales holds Sales by Item, Sales Analytics and Sales Comparison; Customers & orders holds Customer Analytics, Cross-sell Gaps and Customers waiting; Purchase holds Purchases by Item and Purchase Analytics; Stock holds Reorder & slow stock; Money holds Collections, Bills Receivable and Bills Payable; Accounts holds Trial Balance, Profit & Loss, Balance Sheet, Monthly P&L & Balance Sheet and the Daybook. Stock by godown and each item's stock ledger open from the Stock button on the home screen.",
      },
      {
        q: 'Which reports are new in the Takkada app?',
        a: "Sales by Item and Purchases by Item with one-tap grouping, the Insights cards, Sales Comparison, Customers waiting, the stock ledger, cost and margin on each invoice, godown stock by group or category, and Monthly P&L & Balance Sheet with each month's closing stock. They were added between September and November 2026 and are on for every company.",
      },
      {
        q: 'Do the reports work when the office computer is switched off?',
        a: 'Yes. Your books sync from the machine running Tally, and the last synced position stays readable on your phone whether or not that machine is on right now. What you see is your Tally as of the last sync, so a bill entered after it shows once Tally is open and syncs again.',
      },
      {
        q: 'Can I see sales by item and by customer together?',
        a: 'Yes. Open Sales by Item and group it by Customer to see each customer\'s sales, or tap an item to see every customer who bought it at their average price, then the invoices. Sales by Item takes customer returns (credit notes) off and shows them in a Returns column.',
      },
      {
        q: 'Who in my team can see item-wise sales and profit?',
        a: 'Owners and full-access team members see item-wise sales and profit; you choose who else sees reports. Cost and margin on an invoice also need the owner to turn on Show margin on invoice, and then show only to members allowed to see profit.',
      },
      {
        q: 'Can I open a total to see what is inside it?',
        a: 'Yes. A month in the sales register opens into the invoices raised that month, and an invoice opens into its item lines with quantity, rate and GST. The same holds on the party side, where an outstanding figure opens into the individual bills that make it up.',
      },
      {
        q: 'Can I send a report to my CA from the phone?',
        a: 'Yes, as PDF or Excel, from the report screen itself onto WhatsApp or email. Distributors mostly use this at month end for the registers their accountant asks for, and through the month for sending a party his ledger without going back to the office to export it.',
      },
      {
        q: 'Does it handle more than one company?',
        a: 'Yes, unlimited companies on every plan, and you switch between them inside the app. Family businesses that run three or four entities in Tally see each one separately rather than needing a different licence or a different login for each.',
      },
      {
        q: 'What is the MIS Insights add-on?',
        a: 'MIS Insights adds pages such as Customers to call, Stock health, Gross profit, Trend and Day view, and a Today door at the top of Reports. Part of the MIS Insights add-on. Ask us to switch it on for your business.',
      },
    ],
    relatedPosts: [
      {
        slug: 'view-tally-reports-on-mobile',
        title: 'The Five Reports an Owner Actually Opens on a Phone',
      },
      {
        slug: 'item-wise-profit-in-tally-prime',
        title: 'Item Wise Profit in Tally Prime: F7 Steps, the Gaps and a Faster Check',
      },
      {
        slug: 'stock-register-in-tally-prime',
        title: 'Stock Register in Tally Prime: Item Vouchers, Monthly Summary and Export',
      },
      {
        slug: 'stock-ageing-report-tally-prime',
        title: 'Stock Ageing Report in Tally Prime: Slabs, Batches and What to Do Next',
      },
      {
        slug: 'sales-order-pending-report-tally-prime',
        title: 'Sales Order Pending Report in Tally Prime: Who Is Waiting for Which Item',
      },
      {
        slug: 'month-wise-profit-and-loss-tally-prime',
        title: 'Month Wise Profit and Loss in Tally Prime, and Why One Month Looks Like a Loss',
      },
    ],
    priority: 0.9,
  },

  {
    slug: 'import-purchase-from-pdf',
    searchPhrase: 'Import purchase bills from PDF',
    overline: 'AI ENTRY',
    headline: 'Import purchase bills from PDF into Tally without typing every line.',
    subheadline:
      'Supplier bills often arrive as PDFs or photos, and entering each item manually takes time. Simply upload or photograph the bill. Takkada reads the details, matches items with your stock list and prepares a purchase voucher for you to review.',
    answerPoints: [
      'Upload supplier bills as PDFs or photos',
      'Automatically extract item names, quantities, rates and GST',
      'Match bill items with your existing stock items',
      'Review the draft and post it as a purchase voucher in Tally',
    ],
    // 49 words.
    answer:
      'To import purchase bills from PDF into Tally, photograph the supplier bill or upload the file and the lines are read for you. Item, quantity, rate and GST come off the bill as printed, and each line is matched to your own stock items. You check the draft on screen, and it posts as a purchase voucher.',
    waContext: 'feature-import-purchase-from-pdf',
    waMessage:
      'Hi, I want to stop typing supplier purchase bills into Tally by hand. Can you show me how the PDF and photo import works?',
    seo: {
      title: 'Import Purchase Bills From PDF Into Tally | Takkada',
      description:
        'Import a purchase from PDF or a photo into Tally. Items, quantity, rate and GST are matched to your masters, then posted as a voucher after you review it.',
    },
    llms: {
      section: 'Features',
      title: 'Import purchase bills from PDF',
      summary:
        'Purchase bill entry for Tally from a PDF or a phone photo: line items, quantities, rates, GST and the supplier are read and matched against existing masters, unit-of-measure differences reconciled, and the entry posted as a purchase voucher only after a human reviews the draft.',
    },
    footerLabel: 'Import purchase from PDF',
    hero: { screen: 'document-import' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-10-31',
    walkthroughHeading: 'A supplier bill, without the typing',
    detail: {
      overline: 'IN DETAIL',
      heading: 'What the import actually does',
      intro: 'What the app does today, read from the working build. The bold words are the point; the guide has the rest.',
      groups: [
        {
          title: 'What you can send in',
          points: [
            { lead: 'PDF or photo', text: 'A supplier bill as a PDF, JPG or PNG up to 5 MB. A big photo is shrunk on the phone first.' },
            { lead: 'Straight from WhatsApp', text: 'Share the file into the app from WhatsApp, Files or Gallery, or scan it with the camera.' },
            { lead: 'One Imports history', text: 'Every attempt of every kind sits in one list, so a bill started on the road is finished at the desk.' },
          ],
        },
        {
          title: 'It knows what the document is',
          points: [
            { lead: 'Named before it is saved', text: 'A short AI step says purchase invoice, sales invoice, order or bank statement, and asks when it is unsure.' },
            { lead: 'Your GSTIN is the proof', text: 'A bill issued under your own GSTIN is a sale. A supplier bill is never mistaken for one.' },
            { lead: 'Permissions checked twice', text: 'Rights are checked again on the detected kind, so nobody imports a purchase by sending it in as an order.' },
          ],
        },
        {
          title: 'What it reads off the bill',
          points: [
            { lead: 'The whole header', text: 'Supplier, GSTIN, invoice number and date, due date, place of supply, taxable total, CGST, SGST, IGST and grand total.' },
            { lead: 'Every line', text: 'Description, HSN, quantity, unit, rate, GST rate and amount. MRP only when it is printed, never worked out.' },
            { lead: 'Totals rows skipped', text: 'Discount, round-off and sub-total rows are left out. Several invoices in one PDF are flagged, not merged.' },
            { lead: 'Scans still work', text: 'A PDF the AI cannot read falls back to a text reader, and the review screen says so.' },
          ],
        },
        {
          title: "It checks the bill's own maths",
          points: [
            { lead: 'Three ways, one answer', text: 'Totalled from printed amounts, from the rate before tax and from the rate after tax. The one landing on the printed grand total wins.' },
            { lead: 'Printed IGST wins', text: 'A CGST and SGST split between two states is treated as a misread and the GSTINs decide.' },
            { lead: 'Never a quiet difference', text: 'If nothing matches the printed total, a banner says so on review instead of posting the gap.' },
          ],
        },
        {
          title: 'Matched to your Tally, then checked by you',
          points: [
            { lead: 'Supplier from your ledgers', text: 'Suggested from what you have, or created in one tap. The same bill number twice is flagged as a duplicate.' },
            { lead: 'Items remembered', text: "Map a supplier's wording to your stock item once and the next bill matches on its own." },
            { lead: 'Continue says why', text: 'Map 3 more items to continue, or a quantity the bill never stated. Nothing is quietly set to 1.' },
            { lead: 'Posts only on your yes', text: 'Edit HSN, quantity, unit, rate or GST on any line, then approve. Only then is it a purchase voucher.' },
          ],
        },
        {
          title: 'Kept safe',
          points: [
            { lead: 'Reopen any attempt', text: 'The original file is kept for 14 days and a stuck job is retried into the same slot, so one bill never becomes two entries.' },
            { lead: 'Never read twice', text: 'The same file for the same company is not read again, and results never cross companies.' },
            { lead: '15 an hour', text: 'Up to 15 documents per company per hour, then a short wait.' },
            { lead: 'Per member, per register', text: 'The company needs Document Import switched on, and a member needs create rights on the register the document becomes.' },
          ],
        },
      ],
      guide: { slug: 'import-documents', label: 'Read the step-by-step guide to importing a document' },
    },
    walkthrough: [
      {
        icon: 'Camera',
        title: 'Send it the bill however it arrived',
        body:
          'A PDF from the supplier, or a photo of the paper copy taken at the godown. Both go in the same way, which matters because half of them still come as paper.',
        screen: 'import-picker',
      },
      {
        icon: 'ListChecks',
        title: 'The lines are matched to your own masters',
        body:
          'Items are matched to the stock items you already have, the supplier to the ledger you already use, and unit differences between his case and your piece are reconciled rather than creating a duplicate master.',
        screen: 'import-item-match',
      },
      {
        icon: 'ShieldCheck',
        title: 'Nothing posts until a person says so',
        body:
          'The draft is shown line by line with what it read and what it matched. You correct anything that looks wrong and approve it, so a misread rate never reaches your books quietly.',
        screen: 'purchase-review',
      },
      {
        icon: 'BarChart3',
        title: 'The purchase side stays current',
        body:
          'Because the bills go in as they arrive rather than in a weekend batch, your payables and your purchase register are worth reading on a Tuesday afternoon.',
        screen: 'total-fy',
      },
    ],
    comparison: {
      heading: 'How the bill gets into the books',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'Entering a purchase bill from a PDF or a photo',
          takkada: 'Read, matched and posted after review',
          others: 'Not offered, so it is typed',
        },
        {
          feature: 'Matching to your existing item and party masters',
          takkada: 'Matched to what you already have',
          others: 'Not applicable',
        },
        {
          feature: 'When his unit differs from yours',
          takkada: 'Case against piece reconciled on the line',
          others: 'Corrected by hand afterwards',
        },
        {
          feature: 'Review before anything posts',
          takkada: 'Line by line, approved by a person',
          others: 'Not applicable',
        },
        {
          feature: 'A handwritten order slip',
          takkada: 'Photographed and turned into a sales order the same way',
          others: 'Typed in',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'Import from PDF starts on the Growth plan (50 free bill imports a year in Growth, 300 free in Pro), along with unlimited bank statement import.',
    },
    faqs: [
      {
        q: 'What happens if it reads a rate or a quantity wrong?',
        a: 'You catch it before it matters, because nothing posts on its own. The draft is shown line by line with what was read off the bill and what it was matched to, and you approve or correct each line. The entry only becomes a purchase voucher in Tally after a person has said yes to it.',
      },
      {
        q: 'Will it create duplicate stock items for things I already have?',
        a: 'It matches against the masters already in your books rather than creating new ones, including when the supplier writes an item slightly differently from the way you have named it. Where his unit of measure differs from yours, a case against a piece for instance, that is reconciled on the line instead of becoming a second master.',
      },
      {
        q: 'Does it work on a photo, or does it have to be a proper PDF?',
        a: 'Both work. A PDF emailed by the supplier and a phone photo of the paper copy go in the same way, which matters because a large share of supplier bills in this trade still arrive as paper handed over with the goods. A reasonably flat, readable photo is enough.',
      },
      {
        q: 'Can the same thing be done with a handwritten order?',
        a: 'Yes. A retailer’s order written on a slip can be photographed and turned into a sales order against the right party and items, which saves the salesman punching it again in the evening. It goes through the same review step, so nothing reaches the books unchecked.',
      },
      {
        q: 'Where does the finished entry end up?',
        a: 'As a purchase voucher in your Tally against the supplier ledger you already use, exactly as though it had been typed there. Your payables, your purchase register and your stock all move with it, and there is no separate place where imported bills live.',
      },
    ],
    relatedPosts: [
      {
        slug: 'import-purchase-from-pdf-tally',
        title: 'Turn Supplier PDFs into Tally Purchase Entries Automatically',
      },
      {
        slug: 'purchase-report-tally-mobile',
        title: 'Purchase Report from Tally on Your Phone',
      },
      {
        slug: 'how-to-reconcile-bank-statement-tally-mobile',
        title: 'How to Reconcile a Bank Statement With Tally on Mobile',
      },
      {
        slug: 'accounts-payable-in-tally-for-distributors',
        title: 'Accounts Payable in Tally: How Distributors Track What They Owe',
      },
    ],
    priority: 0.9,
  },
  {
    // Was src/routes/TallyOnMobile.jsx, which rendered the entire home page
    // body under this canonical. That made it a near-duplicate of / and is the
    // likeliest reason a head term with its own exact-match URL pulled no
    // entries at all. Operator approved rebuilding it as its own page
    // 2026-08-08. This is the broadest of the feature pages by design: it is
    // the term someone searches before they know what the category is called,
    // so it answers "what can a phone actually do with Tally" and hands off to
    // the narrower pages from there.
    slug: 'tally-on-mobile',
    searchPhrase: 'Tally on mobile',
    overline: 'TALLY ON MOBILE',
    headline: 'Access your Tally data directly from your phone.',
    subheadline:
      "Stay connected to your business data even when you're away from your desk. View important information and manage your business operations through Takkada on your mobile.",
    answerPoints: [
      'Access Tally data from your phone',
      'View business and accounting information on the go',
      'Stay updated without opening your desktop',
      'Manage business activities from anywhere',
    ],
    // 48 words.
    answer:
      'Takkada puts Tally on mobile for distributors: your live books on a phone, plus the work you would otherwise wait to do at the desk. Read outstanding and reports, raise an invoice, send it on WhatsApp, collect by UPI, and every entry lands back in your own Tally.',
    waContext: 'feature-tally-on-mobile',
    waMessage:
      'Hi, I want to use my Tally from my phone instead of being tied to the office machine. Can you show me what Takkada covers?',
    seo: {
      title: 'Tally on Mobile for Distributors | Takkada',
      description:
        'Run Tally on mobile: read outstanding and reports, raise invoices, send them on WhatsApp and collect by UPI. Every entry writes back into your own Tally.',
    },
    llms: {
      section: 'Features',
      title: 'Tally on mobile',
      summary:
        'What a distributor can actually do with Tally from a phone: read live outstanding and over twenty reports, raise invoices and other vouchers in the existing numbering series, dispatch them on WhatsApp, collect by UPI at 0% MDR, and have every entry write back into the same Tally company.',
    },
    footerLabel: 'Tally on mobile',
    hero: { screen: 'home' },
    author: 'founder',
    datePublished: '2026-08-08',
    updated: '2026-08-08',
    walkthroughHeading: 'What the phone actually covers',
    walkthrough: [
      {
        icon: 'LayoutGrid',
        title: 'Your books open where you are standing',
        body:
          'Receivables, payables, sales, purchase and stock on the first screen, read from your own Tally. The last synced position stays readable even when the office machine is off.',
        screen: 'home',
      },
      {
        icon: 'BookOpen',
        title: 'Any party, any bill, in two taps',
        body:
          'Open a retailer and see what he owes, how old it is, and which invoices make it up. Share his ledger on WhatsApp from the same screen instead of promising to send it later.',
        screen: 'party-detail',
      },
      {
        icon: 'ListChecks',
        title: 'Raise the entry, do not just look at it',
        body:
          'Invoices, delivery challans, sales orders, receipts, credit and debit notes, in your own numbering series and your own formats. It is a Tally voucher, not a note to copy across later.',
        screen: 'godown-stock',
      },
      {
        icon: 'CalendarClock',
        title: 'The chasing runs while you do other things',
        body:
          'Reminders go out on WhatsApp on a schedule with the invoice and the ledger attached, and the pay link sits in the message. Receipts match themselves back to the bill they settle.',
        screen: 'reminder-schedule',
      },
    ],
    comparison: {
      heading: 'How far the phone gets you',
      othersLabel: 'Other Tally mobile apps',
      rows: [
        {
          feature: 'Reading the books when the Tally machine is off',
          takkada: 'Yes, the last synced position stays readable',
          others: 'Often needs the office computer running',
        },
        {
          feature: 'Raising a voucher, not only viewing one',
          takkada: '13 voucher types, including credit and debit notes and stock journal',
          others: 'A narrower set, typically built around sales',
        },
        {
          feature: 'Getting paid from the same screen',
          takkada: '0% MDR on UPI collections, no transaction cap, no monthly fee',
          others: 'Reminders, without a zero-MDR collection option',
        },
        {
          feature: 'Your numbering and invoice format',
          takkada: 'Kept exactly as they are in Tally',
          others: "Sometimes replaced by the app's own series",
        },
        {
          feature: 'How the licence is counted',
          takkada: 'Per business, with unlimited companies',
          others: 'Often per device or per company, so each one costs again',
        },
      ],
      disclaimer:
        'Checked on 8 August 2026 against the two Tally mobile apps distributors most often weigh against Takkada. We re-check this every fortnight, because their products move.',
    },
    planPointer: {
      plan: 'Growth',
      note:
        'Reading the books and raising vouchers from the phone both start on Growth, and UPI payment collection is an add-on on either plan.',
    },
    faqs: [
      {
        q: 'Is there an official Tally mobile app?',
        a: 'Tally Solutions does not publish a full mobile app that lets you run your books from a phone. What exists are third-party apps that connect to your existing Tally installation, which is what Takkada is. Your Tally licence, your data and your company stay exactly where they are, and the phone becomes another way into them.',
      },
      {
        q: 'Does my Tally data leave my machine?',
        a: 'Your Tally stays the system of record on your own computer. A connector on that machine syncs with the app so your phone can read current balances and send entries back. You are not migrating to anything, and you can stop using the app without your books being affected.',
      },
      {
        q: 'Do I need my office computer switched on to use it?',
        a: 'Not to read. The last synced position stays readable on your phone whether or not the machine is running. Entries you raise while it is off are queued and land in Tally when it next opens, which for most distributors is the following morning at the latest.',
      },
      {
        q: 'How is this different from remote desktop or TeamViewer?',
        a: 'Remote access gives you the Tally screen on a small display, which means pinching around a keyboard-driven interface and needing the office machine awake and connected. This is a phone app built for a phone, with the registers a distributor actually opens, and it keeps working when that machine is off.',
      },
      {
        q: 'Will it change anything in my Tally?',
        a: 'It writes the vouchers you raise and nothing else. Your numbering series, your invoice formats, your ledger and item masters and your existing entries are untouched. Distributors who have run the same Tally setup for a decade do not have to change any of it to start using a phone alongside it.',
      },
    ],
    relatedPosts: [
      {
        slug: 'tally-on-mobile',
        title: 'The Four Bridges From Your Phone to Tally, and What Each One Costs',
      },
      {
        slug: 'how-to-access-tally-on-mobile-step-by-step',
        title: 'How to Access Tally on Mobile: A Step-by-Step Guide',
      },
      {
        slug: 'is-there-an-official-tally-mobile-app',
        title: 'Is There an Official Tally Mobile App? The Honest Answer',
      },
      {
        slug: 'tally-mobile-par-kaise-chalaye',
        title: 'Tally Mobile Par Kaise Chalaye: Step-by-Step Guide',
      },
    ],
    priority: 0.9,
  },
];

/**
 * Every live feature landing page, in the order they were shipped. The split
 * across two modules is only about file size; nothing downstream knows or cares
 * which batch a page came from.
 * @type {FeaturePage[]}
 */
export const FEATURE_PAGES = [...FIRST_BATCH, ...SECOND_BATCH, ...ALTERNATIVES, ...PERSONAS, ...SCHEMES_DISCOUNT, ...BARCODE, ...AI_AGENT, ...ROUND_THREE, ...HRMS_PAGES, ...STOCK_COUNT_PAGES, ...CUSTOM_FIELDS_PAGES, ...REPORTS_PAGES];

// Which module a page's copy lives in, so the sitemap's <lastmod> tracks the
// file that actually changes when the page is edited.
const SOURCE_FILES = new Map([
  ...FIRST_BATCH.map((page) => [page.slug, 'src/data/featurePages.js']),
  ...SECOND_BATCH.map((page) => [page.slug, 'src/data/featurePagesSecondBatch.js']),
  ...ALTERNATIVES.map((page) => [page.slug, 'src/data/featurePagesAlternatives.js']),
  ...PERSONAS.map((page) => [page.slug, 'src/data/featurePagesPersonas.js']),
  ...ROUND_THREE.map((page) => [page.slug, 'src/data/featurePagesRoundThree.js']),
  ...HRMS_PAGES.map((page) => [page.slug, 'src/data/featurePagesHrms.js']),
  ...STOCK_COUNT_PAGES.map((page) => [page.slug, 'src/data/featurePagesStockCount.js']),
  ...CUSTOM_FIELDS_PAGES.map((page) => [page.slug, 'src/data/featurePagesCustomFields.js']),
  ...REPORTS_PAGES.map((page) => [page.slug, 'src/data/featurePagesReports.js']),
]);

/** Path with the leading slash, e.g. '/salesman-app-tally'. */
export function featurePagePath(page) {
  return `/${page.slug}`;
}

const featurePageMap = new Map(FEATURE_PAGES.map((p) => [p.slug, p]));

/** Look one page up by slug. Returns undefined when the slug is unknown. */
export function getFeaturePage(slug) {
  return featurePageMap.get(slug);
}

// Spread into routeMetadata by src/data/siteMetadata.js. `sourceFile` points at
// this file so the sitemap's <lastmod> moves whenever a page's content is
// edited, which is the honest signal (the template component barely changes).
export const featureRouteMetadata = FEATURE_PAGES.map((page) => ({
  path: featurePagePath(page),
  llms: page.llms,
  sourceFile: SOURCE_FILES.get(page.slug),
  // The page's own edit date, so the sitemap lastmod moves only when this
  // page's copy does, not whenever a sibling in the same data file changes.
  lastmod: page.updated ?? page.datePublished,
  changefreq: 'monthly',
  priority: page.priority,
}));

// One hero, two shapes. A page written before the screen registry carries its
// own `{ image, alt, width, height }`; a page pointed at a real app screen
// carries `{ screen: '<slug>' }` and everything else - both widths, the alt
// text somebody wrote after opening the PNG, the provenance record - travels
// with the registry entry. Every reader goes through here, because the schema
// image, the feature-page LCP img and the hub's lead cards each used to reach
// into `hero.image` on their own and would each have gone blank on the new
// shape.
export function heroShot(page) {
  if (!page?.hero) return null;
  if (page.hero.screen) return screen(page.hero.screen);
  // Normalised to the registry's own shape - `src`, not `image` - so callers
  // never branch. A legacy hero has one width, hence no srcSet.
  const { image, alt, width, height } = page.hero;
  return { src: image, srcSet: undefined, alt, width, height };
}

// A walkthrough step or tour station names its screen by registry slug, like
// the hero. Until Ronak's remaining captures land (WhatsApp chat, permissions,
// beats, visit photo, order link; 2026-09-20) a step may still carry the old
// `image` or `screenshot` shape, which renders as a placeholder through the
// same return shape so the card markup never branches.
export function stepShot(step) {
  if (!step) return null;
  if (step.screen) return screen(step.screen);
  if (step.image) {
    const { image, alt, width, height } = step;
    return { src: image, srcSet: undefined, alt, width, height };
  }
  if (step.screenshot) {
    return {
      src: step.screenshot,
      srcSet: undefined,
      alt: step.screenshotAlt,
      width: 600,
      height: 1242,
    };
  }
  return null;
}

// Consumed by the footer "Features" column in src/data/siteContent.js.
export const featureFooterLinks = FEATURE_PAGES.map((page) => ({
  label: page.footerLabel,
  page: page.slug,
}));
