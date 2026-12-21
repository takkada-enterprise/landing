// Single source of truth for top-level routes. Consumed by the router
// (src/routes/index.jsx), the build-time sitemap generator
// (scripts/generate-sitemap.mjs) and the llms.txt generator
// (scripts/generate-llms-txt.mjs). Keep this file free of React / JSX imports
// so Node ESM can load it directly.
//
// The optional `llms` field is what puts a route into public/llms.txt. Omit it
// and the page is absent from that file. `section` picks the heading it lands
// under ('Key pages' | 'Features' | 'Company'); `title` and `summary` are the
// link text and the one-line description an AI reads. A new feature landing
// page becomes AI-discoverable by adding `llms` here, nothing else.
//
// Feature landing pages are the exception to "add an entry here": they are
// spread in from src/data/featurePages.js, so one object in that file is the
// whole registration (route, sitemap, llms.txt line, footer link).

import { featureRouteMetadata } from './featurePages.js';

export const routeMetadata = [
  {
    path: '/',
    llms: {
      section: 'Key pages',
      title: 'Home',
      summary:
        "Takkada is Tally on mobile for distributors: billing with e-invoice, 20+ reports, stock, orders, field sales, dispatch, WhatsApp reminders and UPI collection. Pricing and FAQs.",
    },
    sourceFile: 'src/routes/Home.jsx',
    changefreq: 'weekly',
    priority: 1.0,
  },
  {
    path: '/about-us',
    llms: {
      section: 'Company',
      title: 'About Takkada',
      summary:
        "Built by Pay Saathi Innovation LLP in Guwahati, Assam, for Indian distributors and wholesalers on Tally.",
    },
    sourceFile: 'src/routes/AboutUs.jsx',
    changefreq: 'monthly',
    priority: 0.7,
  },
  {
    path: '/contact-us',
    llms: {
      section: 'Company',
      title: 'Contact',
      summary:
        "Phone, email and demo booking.",
    },
    sourceFile: 'src/routes/ContactUs.jsx',
    changefreq: 'monthly',
    priority: 0.7,
  },
  {
    path: '/privacy-policy',
    sourceFile: 'src/routes/PrivacyPolicy.jsx',
    changefreq: 'yearly',
    priority: 0.3,
  },
  {
    path: '/ai-assistant',
    sourceFile: 'src/routes/AiAssistant.jsx',
    changefreq: 'monthly',
    priority: 0.5,
  },
  {
    path: '/terms-and-conditions',
    sourceFile: 'src/routes/TermsAndConditions.jsx',
    changefreq: 'yearly',
    priority: 0.3,
  },
  {
    path: '/refund-policy',
    sourceFile: 'src/routes/RefundPolicy.jsx',
    changefreq: 'yearly',
    priority: 0.3,
  },
  {
    path: '/mobile-tally',
    llms: {
      section: 'Features',
      title: 'Tally on mobile',
      summary:
        "See Tally reports, outstanding and ledgers from a phone, send WhatsApp reminders and share statements. Works with TallyPrime and Tally ERP 9.",
    },
    sourceFile: 'src/routes/MobileTally.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/whatsapp-invoice-tally',
    llms: {
      section: 'Features',
      title: 'WhatsApp invoicing from Tally',
      summary:
        "Salesmen raise invoices at the retailer's shop from their phone. Syncs to Tally in real time and the retailer gets the PDF on WhatsApp.",
    },
    sourceFile: 'src/routes/WhatsAppInvoice.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/auto-reconciliation-tally',
    llms: {
      section: 'Features',
      title: 'Payment reconciliation software for Tally',
      summary:
        "Payments auto-match to the correct Tally invoice. Partial, bulk and unreferenced payments handled, entries post into Tally automatically.",
    },
    sourceFile: 'src/routes/AutoReconciliation.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/reconciliation',
    sourceFile: 'src/routes/AutoReconciliation.jsx',
    changefreq: 'monthly',
    priority: 0.7,
    sitemap: false,
  },
  {
    path: '/for-distributors',
    llms: {
      section: 'Key pages',
      title: 'Distributor management software for Tally',
      summary:
        "The whole distributor day on Tally from a phone: orders, billing, stock, salesmen, dispatch, reminders and collection, for businesses serving 30-300 retailers.",
    },
    sourceFile: 'src/routes/ForDistributors.jsx',
    changefreq: 'monthly',
    priority: 0.9,
  },
  {
    path: '/tally-mobile-app-comparison',
    llms: {
      section: 'Key pages',
      title: 'Tally mobile app comparison',
      summary:
        "Takkada compared with other Tally mobile apps, feature by feature.",
    },
    sourceFile: 'src/routes/TallyMobileComparison.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/demo',
    llms: {
      section: 'Key pages',
      title: 'Live demo',
      summary:
        "Try Takkada on a demo company with real-shaped books, no installation.",
    },
    sourceFile: 'src/routes/TryDemo.jsx',
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/features',
    llms: {
      section: 'Key pages',
      title: 'All features',
      summary:
        "Directory of every Takkada feature page, grouped by the distributor's day: taking the order, billing, loading and stock, sending, reminding and collecting, and back in Tally.",
    },
    sourceFile: 'src/routes/Features.jsx',
    changefreq: 'monthly',
    priority: 0.9,
  },
  {
    path: '/partners',
    llms: {
      section: 'Key pages',
      title: 'Tally partner program',
      summary:
        "The reseller program for Tally partners: recurring commission on every plan and renewal.",
    },
    sourceFile: 'src/routes/Partners.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/become-a-partner',
    sourceFile: 'src/routes/Partners.jsx',
    changefreq: 'monthly',
    priority: 0.6,
    // Alias of /partners (already canonicals there). Keeping it in the
    // sitemap made crawlers see a duplicate; the route stays live for
    // inbound links but is excluded from sitemap.xml (2026-07 audit item 4).
    sitemap: false,
  },
  {
    path: '/customised-erp',
    llms: {
      section: 'Key pages',
      title: 'Customised ERP',
      summary:
        'Modular Tally ERP solutions for distributors: custom billing counters, field sales, barcode systems, manufacturing, and multi-company setups.',
    },
    sourceFile: 'src/routes/CustomisedErp.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/pune',
    llms: {
      section: 'Key pages',
      title: 'Takkada in Pune (Value Data System)',
      summary:
        'GST billing, e-way billing, payment reminders, AI calling, stock inventory, 20+ Tally reports, salesman access, own-number WhatsApp, dispatch and custom ERP in Pune and nearby areas with full support from Value Data System and its partners.',
    },
    sourceFile: 'src/routes/PuneLanding.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/excel-to-tally',
    llms: {
      section: 'Key pages',
      title: 'Free Excel to Tally Converter',
      summary:
        'Free browser-only tool to convert Excel sales invoice sheets into TallyPrime and Tally.ERP 9 XML files locally on your device.',
    },
    sourceFile: 'src/routes/ExcelToTally.jsx',
    changefreq: 'monthly',
    priority: 0.9,
  },
  {
    path: '/free-invoice-generator',
    llms: {
      section: 'Key pages',
      title: 'Free GST invoice generator',
      summary:
        'Free browser-only tool to make a GST invoice with CGST, SGST or IGST worked out from the two states, and download it as a PDF.',
    },
    sourceFile: 'src/routes/FreeInvoiceGenerator.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/purchase-order-generator',
    llms: {
      section: 'Key pages',
      title: 'Free purchase order generator',
      summary:
        'Free browser-only tool to make a purchase order for a supplier with items, rates and GST, and download it as a PDF.',
    },
    sourceFile: 'src/routes/PurchaseOrderGenerator.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/gst-calculator',
    llms: {
      section: 'Key pages',
      title: 'GST calculator',
      summary:
        'Free calculator to add GST to a price or remove it from an inclusive price, with the CGST, SGST and IGST split.',
    },
    sourceFile: 'src/routes/GstCalculator.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/gst-late-fee-calculator',
    llms: {
      section: 'Key pages',
      title: 'GST late fee calculator',
      summary:
        'Free calculator for the late fee and 18% interest on a late GSTR-3B or GSTR-1, by turnover slab, with the CGST and SGST split.',
    },
    sourceFile: 'src/routes/GstLateFeeCalculator.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/business-loan-emi-calculator',
    llms: {
      section: 'Key pages',
      title: 'Business loan EMI calculator',
      summary:
        'Free calculator for the monthly EMI, total interest and year-wise repayment of a business loan.',
    },
    sourceFile: 'src/routes/BusinessLoanEmiCalculator.jsx',
    changefreq: 'monthly',
    priority: 0.8,
  },
  ...featureRouteMetadata,
];
