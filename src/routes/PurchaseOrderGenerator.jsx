// Free purchase order generator (/purchase-order-generator). The working tool
// is BillDocumentGenerator with the purchase-order config; this file carries
// the page copy around it. Motion: none (see FreeToolLayout).
import FreeToolLayout from '../components/FreeToolLayout';
import BillDocumentGenerator, { PURCHASE_ORDER_DOC } from '../components/BillDocumentGenerator';
import Link from '../components/SiteLink.jsx';

export const PO_SEO = {
  title: 'Free Purchase Order Generator: PO PDF Online | Takkada',
  description:
    'Make a purchase order for your supplier with items, rates and GST, then download it as a PDF. Free, no login, and it stays in your browser.',
  path: '/purchase-order-generator',
};

const FAQS = [
  {
    q: 'Is this purchase order generator free?',
    a: 'Yes. There is no login, no limit on the number of purchase orders and no watermark on the PDF.',
  },
  {
    q: 'Why does a purchase order show GST?',
    a: 'So you and the supplier agree on the landed cost before the goods move. The GST shown is what the supplier is expected to charge on their invoice, worked out from their state and yours.',
  },
  {
    q: 'Is a purchase order a tax document?',
    a: 'No. A purchase order is your written order to the supplier. The tax document is the supplier’s invoice, and you claim input tax credit on that invoice, not on the PO.',
  },
  {
    q: 'Is my data uploaded anywhere?',
    a: 'No. The purchase order is built inside your browser tab. Your business details are saved only in this browser, and Clear saved details removes them.',
  },
  {
    q: 'Can I match the supplier bill to this PO in Tally?',
    a: 'This page makes a standalone PDF. When the supplier’s bill arrives as a PDF, Takkada can read it and enter the purchase into Tally for you.',
  },
];

const guide = (
  <>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">What to put on a purchase order</h2>
      <p>
        A purchase order settles the argument before it starts. When the carton count, the rate or
        the delivery date on the supplier&rsquo;s bill does not match what you asked for, the PO is
        the paper you point to. Every PO from this tool carries:
      </p>
      <ul>
        <li>Your business name, address and GSTIN, and the supplier&rsquo;s</li>
        <li>A PO number and date, so the supplier can quote it on their invoice and challan</li>
        <li>Each item with HSN code, quantity, unit, agreed rate and any discount</li>
        <li>GST at the rate you expect, split into CGST and SGST or IGST by the two states</li>
        <li>A deliver-by date and the payment and freight terms you agreed</li>
      </ul>
    </section>

    <section className="ett-guide-block">
      <h2 className="ett-section-heading">From purchase order to entry in Tally</h2>
      <p>
        The PO goes out, the goods and the supplier&rsquo;s bill come back, and someone types that
        bill into Tally line by line. For a distributor taking twenty supplier bills a week, that
        typing is where the hours go. With Takkada you{' '}
        <Link to="/import-purchase-from-pdf">import the supplier&rsquo;s PDF bill</Link> and it is
        entered into Tally for you, so you only check it against the PO. The rest of{' '}
        <Link to="/tally-on-mobile">Tally is on your phone</Link> too: stock, payables and 20+
        reports.
      </p>
    </section>
  </>
);

export default function PurchaseOrderGenerator() {
  return (
    <FreeToolLayout
      className="fig-page"
      seo={PO_SEO}
      crumb="Purchase Order Generator"
      appName="Takkada Free Purchase Order Generator"
      overline="Free billing tool"
      title="Free Purchase Order Generator"
      sub="Write down what you are ordering, at what rate and by when. GST is worked out from your state and the supplier's, and the PO downloads as a PDF you can send on WhatsApp."
      chips={['No login', 'Stays in your browser', 'No watermark']}
      ctaContext="purchase-order-generator"
      cta={{
        eyebrow: 'Buying for a Tally business?',
        heading: 'Stop typing supplier bills into Tally',
        body: 'Takkada is Tally on mobile. Import the supplier’s PDF bill straight into Tally, check stock and payables from your phone, and see 20+ reports without going to the office PC.',
      }}
      faqs={FAQS}
      guide={guide}
      disclaimer="This tool makes a document from what you type. Confirm rates and GST with your supplier."
    >
      <BillDocumentGenerator doc={PURCHASE_ORDER_DOC} />
    </FreeToolLayout>
  );
}
