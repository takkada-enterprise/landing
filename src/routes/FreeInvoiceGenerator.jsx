// Free GST invoice generator (/free-invoice-generator). The working tool is
// BillDocumentGenerator with the invoice config; this file carries the page
// copy around it. Motion: none (see FreeToolLayout).
import FreeToolLayout from '../components/FreeToolLayout';
import BillDocumentGenerator, { INVOICE_DOC } from '../components/BillDocumentGenerator';
import Link from '../components/SiteLink.jsx';

export const FIG_SEO = {
  title: 'Free GST Invoice Generator: Make a Bill PDF | Takkada',
  description:
    'Make a GST invoice with CGST, SGST or IGST worked out for you, then download it as a PDF. Free, no login, and the bill stays in your browser.',
  path: '/free-invoice-generator',
};

const FAQS = [
  {
    q: 'Is this invoice generator free?',
    a: 'Yes. There is no login, no limit on the number of invoices and no watermark on the PDF.',
  },
  {
    q: 'Is the invoice I make uploaded anywhere?',
    a: 'No. The invoice is built inside your browser tab. Your business details are saved only in this browser so the next bill starts filled in, and Clear saved details removes them.',
  },
  {
    q: 'How does it decide between CGST + SGST and IGST?',
    a: 'It compares your state with the place of supply. Same state means CGST and SGST at half the rate each. Different states means IGST at the full rate. Typing a GSTIN fills the state from its first two digits.',
  },
  {
    q: 'Does it create an e-invoice with IRN and QR code?',
    a: 'No. This tool makes a regular tax invoice PDF. A business above ₹5 crore annual turnover has to report B2B invoices to the IRP for an IRN and QR code, which Takkada does from the phone against the voucher in Tally.',
  },
  {
    q: 'Will the invoice go into my Tally?',
    a: 'Not from this page. The PDF is a standalone bill. If you bill from Tally, Takkada lets you create the same invoice on your phone and saves it straight into Tally.',
  },
];

const guide = (
  <>
    <section className="ett-guide-block">
      <h2 className="ett-section-heading">What a GST invoice has to show</h2>
      <p>
        A tax invoice under GST is checked line by line when your customer claims input tax credit,
        so a missing field is a real problem for them. Rule 46 of the CGST Rules lists what it must
        carry, and this generator puts each of these on the PDF:
      </p>
      <ul>
        <li>Your name, address and GSTIN, and the customer&rsquo;s GSTIN when they are registered</li>
        <li>A unique invoice number in one series for the financial year, and the invoice date</li>
        <li>HSN code for goods or SAC for services, description, quantity, unit and rate</li>
        <li>Taxable value after discount, the GST rate, and the CGST, SGST or IGST amount</li>
        <li>Place of supply with its state code, when the supply crosses a state line</li>
        <li>The signature of you or your authorised person</li>
      </ul>
    </section>

    <section className="ett-guide-block">
      <h2 className="ett-section-heading">CGST and SGST or IGST: how the tool decides</h2>
      <p>
        The tax head depends on two states: where you are registered and the place of supply. A
        Guwahati distributor billing a retailer in Tezpur charges CGST and SGST, each at half the
        rate. On an 18% item worth <span className="tabular-nums">₹10,000</span> that is{' '}
        <span className="tabular-nums">₹900</span> CGST and <span className="tabular-nums">₹900</span>{' '}
        SGST. The same item sent to Siliguri in West Bengal carries{' '}
        <span className="tabular-nums">₹1,800</span> IGST instead.
      </p>
      <p>
        Type a GSTIN and the state fills in from its first two digits (18 is Assam, 19 is West
        Bengal). If the goods are delivered somewhere other than the customer&rsquo;s billing state,
        set the place of supply by hand.
      </p>
    </section>

    <section className="ett-guide-block">
      <h2 className="ett-section-heading">When a PDF invoice is not enough</h2>
      <p>
        Once your aggregate turnover crosses <span className="tabular-nums">₹5 crore</span> in any
        year, B2B invoices have to be reported to the Invoice Registration Portal for an IRN and QR
        code, and goods worth more than <span className="tabular-nums">₹50,000</span> moving by road
        usually need an e-way bill. This free tool does neither. It is meant for a quick bill, a
        sample, or a business that is not on billing software yet.
      </p>
      <p>
        If your books are in Tally, the bill should be in Tally too, or your outstanding and GST
        returns stop matching. <Link to="/tally-on-mobile">Takkada puts Tally on your phone</Link>:
        you create the invoice from the phone,{' '}
        <Link to="/e-invoice-from-phone">generate the e-invoice and e-way bill</Link> against the
        same voucher, and <Link to="/whatsapp-invoice-tally">send the PDF on WhatsApp</Link> the
        moment it is saved.
      </p>
    </section>
  </>
);

export default function FreeInvoiceGenerator() {
  return (
    <FreeToolLayout
      className="fig-page"
      seo={FIG_SEO}
      crumb="Free Invoice Generator"
      appName="Takkada Free GST Invoice Generator"
      overline="Free billing tool"
      title="Free GST Invoice Generator"
      sub="Fill in your business, the customer and the items. CGST and SGST, or IGST, is worked out from the two states, and the bill downloads as a PDF you can send on WhatsApp."
      chips={['No login', 'Stays in your browser', 'No watermark']}
      ctaContext="free-invoice-generator"
      cta={{
        eyebrow: 'Already billing in Tally?',
        heading: 'Make the same bill on your phone and it saves into Tally',
        body: 'Takkada is Tally on mobile. Create the invoice from your phone, generate the e-invoice and e-way bill, send the PDF on WhatsApp, and check 20+ reports, stock and outstanding without going to the office PC.',
      }}
      faqs={FAQS}
      guide={guide}
      disclaimer="This tool makes a document from what you type. Check the GST rate and HSN code for your goods before sending the invoice."
    >
      <BillDocumentGenerator doc={INVOICE_DOC} />
    </FreeToolLayout>
  );
}
