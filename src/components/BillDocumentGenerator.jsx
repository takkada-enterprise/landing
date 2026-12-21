/*
 * The bill-making tool behind /free-invoice-generator and
 * /purchase-order-generator. One engine, two documents: the `doc` config
 * (INVOICE_DOC or PURCHASE_ORDER_DOC below) swaps the labels, the party and
 * which side's state decides CGST + SGST against IGST.
 *
 * The form fills a live A4 sheet beside it, and "Download PDF" hands that
 * sheet to the browser's own print dialog (Save as PDF). The print rules in
 * src/free-tools.css hide everything but `.fig-sheet`. No PDF library, no
 * upload, no login. Your business details are remembered in this browser's
 * localStorage so the next document starts with the letterhead filled.
 *
 * Motion: none beyond the shared field focus transition. The preview updating
 * as you type is the teaching, and it needs no animation.
 */
import { useEffect, useMemo, useState } from 'react';
import { Download, ImagePlus, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { track } from '../lib/track';
import {
  BLANK_BUYER,
  BLANK_SELLER,
  GST_RATES,
  GST_STATES,
  SELLER_STORAGE_KEY,
  UNITS,
  addDaysIso,
  amountInWords,
  blankItem,
  computeInvoice,
  formatDateIn,
  formatPaise,
  formatRate,
  formatRateOption,
  isValidGstin,
  normaliseGstin,
  stateCodeFromGstin,
  stateName,
  todayIso,
} from '../lib/invoiceGenerator';

export const INVOICE_DOC = {
  kind: 'invoice',
  sheetTitle: 'Tax Invoice',
  numberLabel: 'Invoice no.',
  defaultNumber: 'INV-001',
  dateLabel: 'Invoice date',
  dueLabel: 'Due date',
  dueDays: 30,
  partyStepTitle: 'Customer and invoice details',
  party: 'Customer',
  partySheetLabel: 'Bill to',
  partyPlaceholder: 'Gupta General Store',
  itemPlaceholder: 'Parle-G 800g (case of 12)',
  showBank: true,
  defaultNotes: 'Thank you for your business.',
  termsPlaceholder: 'Payment due in 30 days. Goods once sold will not be taken back.',
  newLabel: 'New invoice',
  event: 'invoice_pdf_download',
  page: 'free-invoice-generator',
};

export const PURCHASE_ORDER_DOC = {
  kind: 'purchase-order',
  sheetTitle: 'Purchase Order',
  numberLabel: 'PO no.',
  defaultNumber: 'PO-001',
  dateLabel: 'PO date',
  dueLabel: 'Deliver by',
  dueDays: 7,
  partyStepTitle: 'Supplier and order details',
  party: 'Supplier',
  partySheetLabel: 'Supplier',
  partyPlaceholder: 'Assam Agro Foods Pvt Ltd',
  itemPlaceholder: 'Sunflower oil 1L pouch (carton of 10)',
  showBank: false,
  defaultNotes: 'Please quote this PO number on your invoice and delivery challan.',
  termsPlaceholder: 'Rates include freight. Payment 30 days from receipt of goods.',
  newLabel: 'New purchase order',
  event: 'purchase_order_pdf_download',
  page: 'purchase-order-generator',
};

const MAX_LOGO_BYTES = 1024 * 1024;

function freshMeta(doc) {
  const date = todayIso();
  return { number: doc.defaultNumber, date, dueDate: addDaysIso(date, doc.dueDays), placeOfSupply: '' };
}

function Field({ label, wide = false, children }) {
  return (
    <label className={`ett-field${wide ? ' fig-field--wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function StateSelect({ value, onChange, placeholder = 'Select state' }) {
  return (
    <select value={value} onChange={onChange} className="fig-select">
      <option value="">{placeholder}</option>
      {GST_STATES.map((s) => (
        <option key={s.code} value={s.code}>
          {s.code} · {s.name}
        </option>
      ))}
    </select>
  );
}

function DocumentSheet({ doc, seller, buyer, meta, items, calc, notes, terms, placeOfSupply }) {
  const filledLines = calc.lines
    .map((line, i) => ({ line, item: items[i] }))
    .filter(({ item, line }) => item.name.trim() || line.taxablePaise > 0);
  const amt = (paise) => formatPaise(paise, { symbol: false });

  return (
    <div className="fig-sheet" aria-label={`${doc.sheetTitle} preview`}>
      <header className="fig-sheet-head">
        <div className="fig-sheet-seller">
          {seller.logo && <img src={seller.logo} alt="" className="fig-sheet-logo" />}
          <div>
            <p className="fig-sheet-seller-name">{seller.name || 'Your business name'}</p>
            {seller.address && <p className="fig-sheet-line fig-pre">{seller.address}</p>}
            {seller.gstin && (
              <p className="fig-sheet-line">
                GSTIN: <span className="fig-mono">{seller.gstin}</span>
              </p>
            )}
            {seller.state && (
              <p className="fig-sheet-line">
                State: {stateName(seller.state)} ({seller.state})
              </p>
            )}
            {(seller.phone || seller.email) && (
              <p className="fig-sheet-line">{[seller.phone, seller.email].filter(Boolean).join(' · ')}</p>
            )}
          </div>
        </div>
        <div className="fig-sheet-title-block">
          <p className="fig-sheet-title">{doc.sheetTitle}</p>
          <dl className="fig-sheet-meta tabular-nums">
            <div>
              <dt>{doc.numberLabel}</dt>
              <dd>{meta.number || '-'}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatDateIn(meta.date) || '-'}</dd>
            </div>
            {meta.dueDate && (
              <div>
                <dt>{doc.dueLabel}</dt>
                <dd>{formatDateIn(meta.dueDate)}</dd>
              </div>
            )}
            {placeOfSupply && (
              <div>
                <dt>Place of supply</dt>
                <dd>
                  {stateName(placeOfSupply)} ({placeOfSupply})
                </dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      <section className="fig-sheet-party">
        <p className="fig-sheet-label">{doc.partySheetLabel}</p>
        <p className="fig-sheet-party-name">{buyer.name || `${doc.party} name`}</p>
        {buyer.address && <p className="fig-sheet-line fig-pre">{buyer.address}</p>}
        {buyer.gstin && (
          <p className="fig-sheet-line">
            GSTIN: <span className="fig-mono">{buyer.gstin}</span>
          </p>
        )}
        {buyer.phone && <p className="fig-sheet-line">Phone: {buyer.phone}</p>}
      </section>

      <div className="fig-sheet-table-wrap">
        <table className="fig-sheet-table tabular-nums">
          <thead>
            <tr>
              <th className="fig-col-num">#</th>
              <th>Item</th>
              <th>HSN/SAC</th>
              <th className="fig-r">Qty</th>
              <th className="fig-r">Rate</th>
              <th className="fig-r">Disc.</th>
              <th className="fig-r">GST</th>
              <th className="fig-r">Amount</th>
            </tr>
          </thead>
          <tbody>
            {filledLines.length === 0 ? (
              <tr>
                <td colSpan={8} className="fig-sheet-empty">
                  Add an item to see it here.
                </td>
              </tr>
            ) : (
              filledLines.map(({ line, item }, idx) => (
                <tr key={item.id}>
                  <td className="fig-col-num">{idx + 1}</td>
                  <td>{item.name || '-'}</td>
                  <td>{item.hsn}</td>
                  <td className="fig-r">
                    {line.qty} {item.unit}
                  </td>
                  <td className="fig-r">{amt(Math.round(line.rate * 100))}</td>
                  <td className="fig-r">{line.discountPct ? formatRate(line.discountPct) : '-'}</td>
                  <td className="fig-r">{formatRate(line.gstRate)}</td>
                  <td className="fig-r">{amt(line.taxablePaise)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="fig-sheet-bottom">
        <div className="fig-sheet-bottom-left">
          {calc.taxSummary.length > 0 && (
            <table className="fig-sheet-taxtable tabular-nums">
              <thead>
                <tr>
                  <th>GST rate</th>
                  <th className="fig-r">Taxable</th>
                  {calc.interState ? (
                    <th className="fig-r">IGST</th>
                  ) : (
                    <>
                      <th className="fig-r">CGST</th>
                      <th className="fig-r">SGST</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {calc.taxSummary.map((row) => (
                  <tr key={row.gstRate}>
                    <td>{formatRate(row.gstRate)}</td>
                    <td className="fig-r">{amt(row.taxablePaise)}</td>
                    {calc.interState ? (
                      <td className="fig-r">{amt(row.igstPaise)}</td>
                    ) : (
                      <>
                        <td className="fig-r">{amt(row.cgstPaise)}</td>
                        <td className="fig-r">{amt(row.sgstPaise)}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="fig-sheet-words">
            <span className="fig-sheet-label">Amount in words</span>
            {amountInWords(calc.totalPaise)}
          </p>
          {doc.showBank && (seller.bankName || seller.accountNo || seller.ifsc || seller.upiId) && (
            <div className="fig-sheet-bank">
              <p className="fig-sheet-label">Bank details</p>
              {seller.bankName && <p className="fig-sheet-line">Bank: {seller.bankName}</p>}
              {seller.accountNo && <p className="fig-sheet-line tabular-nums">A/c no.: {seller.accountNo}</p>}
              {seller.ifsc && (
                <p className="fig-sheet-line">
                  IFSC: <span className="fig-mono">{seller.ifsc}</span>
                </p>
              )}
              {seller.upiId && <p className="fig-sheet-line">UPI: {seller.upiId}</p>}
            </div>
          )}
        </div>

        <dl className="fig-sheet-totals tabular-nums">
          {calc.discountPaise > 0 && (
            <div>
              <dt>Discount</dt>
              <dd>-{formatPaise(calc.discountPaise)}</dd>
            </div>
          )}
          <div>
            <dt>Taxable value</dt>
            <dd>{formatPaise(calc.taxablePaise)}</dd>
          </div>
          {calc.interState ? (
            <div>
              <dt>IGST</dt>
              <dd>{formatPaise(calc.igstPaise)}</dd>
            </div>
          ) : (
            <>
              <div>
                <dt>CGST</dt>
                <dd>{formatPaise(calc.cgstPaise)}</dd>
              </div>
              <div>
                <dt>SGST</dt>
                <dd>{formatPaise(calc.sgstPaise)}</dd>
              </div>
            </>
          )}
          {calc.roundOffPaise !== 0 && (
            <div>
              <dt>Round off</dt>
              <dd>{formatPaise(calc.roundOffPaise)}</dd>
            </div>
          )}
          <div className="fig-sheet-grand">
            <dt>Total</dt>
            <dd>{formatPaise(calc.totalPaise)}</dd>
          </div>
        </dl>
      </div>

      {(notes || terms) && (
        <div className="fig-sheet-notes">
          {notes && (
            <div>
              <p className="fig-sheet-label">Notes</p>
              <p className="fig-sheet-line fig-pre">{notes}</p>
            </div>
          )}
          {terms && (
            <div>
              <p className="fig-sheet-label">Terms and conditions</p>
              <p className="fig-sheet-line fig-pre">{terms}</p>
            </div>
          )}
        </div>
      )}

      <footer className="fig-sheet-sign">
        <p>For {seller.name || 'your business'}</p>
        <p className="fig-sheet-sign-line">Authorised signatory</p>
      </footer>
    </div>
  );
}

export default function BillDocumentGenerator({ doc }) {
  const isPo = doc.kind === 'purchase-order';
  const [seller, setSeller] = useState(BLANK_SELLER);
  const [buyer, setBuyer] = useState(BLANK_BUYER);
  const [meta, setMeta] = useState(() => freshMeta(doc));
  const [items, setItems] = useState(() => [blankItem()]);
  const [notes, setNotes] = useState(doc.defaultNotes);
  const [terms, setTerms] = useState('');
  const [roundOff, setRoundOff] = useState(true);
  const [rememberSeller, setRememberSeller] = useState(true);
  const [formError, setFormError] = useState('');
  const [logoError, setLogoError] = useState('');
  const [hydrated, setHydrated] = useState(false);

  // Restore the saved letterhead after mount, never during render, so the
  // pre-rendered HTML and the first client render match.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SELLER_STORAGE_KEY);
      if (saved) setSeller({ ...BLANK_SELLER, ...JSON.parse(saved) });
    } catch {
      // A blocked or corrupt store just means starting blank.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (rememberSeller) {
        window.localStorage.setItem(SELLER_STORAGE_KEY, JSON.stringify(seller));
      } else {
        window.localStorage.removeItem(SELLER_STORAGE_KEY);
      }
    } catch {
      // Storage full (a large logo) or disabled: the document still works.
    }
  }, [seller, rememberSeller, hydrated]);

  // On an invoice you are the supplier and the customer's state is the place
  // of supply. On a purchase order the supplier is the other side and the goods
  // come to you, so your own state is the place of supply.
  const supplierState = isPo ? buyer.state : seller.state;
  const placeOfSupply = isPo ? meta.placeOfSupply || seller.state : meta.placeOfSupply || buyer.state;
  const calc = useMemo(
    () => computeInvoice({ items, sellerState: supplierState, placeOfSupply, roundOff }),
    [items, supplierState, placeOfSupply, roundOff]
  );

  const withGstin = (prev, value) => {
    const gstin = normaliseGstin(value);
    return { ...prev, gstin, state: stateCodeFromGstin(gstin) || prev.state };
  };

  const updateSeller = (key) => (e) => {
    const { value } = e.target;
    setSeller((prev) => {
      if (key === 'gstin') return withGstin(prev, value);
      if (key === 'ifsc') return { ...prev, ifsc: value.toUpperCase() };
      return { ...prev, [key]: value };
    });
  };

  const updateBuyer = (key) => (e) => {
    const { value } = e.target;
    setBuyer((prev) => (key === 'gstin' ? withGstin(prev, value) : { ...prev, [key]: value }));
  };

  const updateMeta = (key) => (e) => {
    const { value } = e.target;
    setMeta((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (id, key) => (e) => {
    const { value } = e.target;
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [key]: value } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, blankItem()]);
  const removeItem = (id) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : [blankItem()]));

  const handleLogo = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Pick a PNG or JPG image.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError('Logo must be under 1 MB.');
      return;
    }
    setLogoError('');
    const reader = new FileReader();
    reader.onload = () => setSeller((prev) => ({ ...prev, logo: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const clearSaved = () => {
    setSeller(BLANK_SELLER);
    try {
      window.localStorage.removeItem(SELLER_STORAGE_KEY);
    } catch {
      // nothing saved to clear
    }
  };

  const startNew = () => {
    setBuyer(BLANK_BUYER);
    setItems([blankItem()]);
    setMeta(freshMeta(doc));
    setFormError('');
  };

  const handleDownload = () => {
    const missing = [];
    if (!seller.name.trim()) missing.push('your business name');
    if (!buyer.name.trim()) missing.push(`the ${doc.party.toLowerCase()} name`);
    if (!calc.lines.some((l) => l.taxablePaise > 0)) missing.push('at least one item with a rate');
    if (missing.length) {
      setFormError(`Add ${missing.join(', ')} before downloading.`);
      return;
    }
    setFormError('');
    track(doc.event, { page: doc.page, lines: calc.lines.length });
    // The browser names the saved PDF after the document title.
    const previousTitle = document.title;
    document.title = `${doc.sheetTitle} ${meta.number || ''}`.trim();
    const restore = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  };

  const sellerGstinBad = seller.gstin.length === 15 && !isValidGstin(seller.gstin);
  const buyerGstinBad = buyer.gstin.length === 15 && !isValidGstin(buyer.gstin);
  const partyLower = doc.party.toLowerCase();

  let taxHint;
  if (!supplierState || !placeOfSupply) {
    taxHint = `Pick your state and the ${partyLower}'s state to choose between CGST + SGST and IGST.`;
  } else if (calc.interState) {
    taxHint = `Different states (${supplierState} to ${placeOfSupply}): IGST applies.`;
  } else {
    taxHint = `Same state (${placeOfSupply}): CGST and SGST apply at half the rate each.`;
  }

  return (
    <div className="fig-workspace">
      <div className="ett-tool-card fig-form">
        <div className="ett-step-block">
          <span className="ett-step-badge">Step 1</span>
          <h2 className="ett-step-title">Your business</h2>
          <div className="fig-grid">
            <Field label="Business name" wide>
              <input value={seller.name} onChange={updateSeller('name')} placeholder="Sharma Traders" />
            </Field>
            <Field label="GSTIN (optional)">
              <input
                value={seller.gstin}
                onChange={updateSeller('gstin')}
                maxLength={15}
                placeholder="18ABCDE1234F1Z5"
                aria-invalid={sellerGstinBad}
              />
            </Field>
            <Field label="State">
              <StateSelect value={seller.state} onChange={updateSeller('state')} />
            </Field>
            <Field label="Address" wide>
              <textarea
                rows={2}
                value={seller.address}
                onChange={updateSeller('address')}
                placeholder="Shop no., street, city, PIN"
              />
            </Field>
            <Field label="Phone">
              <input value={seller.phone} onChange={updateSeller('phone')} inputMode="tel" />
            </Field>
            <Field label="Email">
              <input value={seller.email} onChange={updateSeller('email')} type="email" />
            </Field>
          </div>
          {sellerGstinBad && (
            <p className="fig-hint fig-hint--warn">This GSTIN does not look right. Check it once.</p>
          )}

          <div className="fig-logo-row">
            <label className="cta-btn cta-btn--outline fig-logo-btn">
              <ImagePlus size={16} aria-hidden="true" /> {seller.logo ? 'Change logo' : 'Add logo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogo}
                className="ett-file-input"
              />
            </label>
            {seller.logo && (
              <button type="button" className="fig-text-btn" onClick={() => setSeller((p) => ({ ...p, logo: '' }))}>
                Remove logo
              </button>
            )}
            {logoError && <span className="fig-hint fig-hint--warn">{logoError}</span>}
          </div>

          {doc.showBank && (
            <details className="fig-more">
              <summary>Bank and UPI details (printed on the bill)</summary>
              <div className="fig-grid">
                <Field label="Bank name">
                  <input value={seller.bankName} onChange={updateSeller('bankName')} />
                </Field>
                <Field label="Account number">
                  <input value={seller.accountNo} onChange={updateSeller('accountNo')} inputMode="numeric" />
                </Field>
                <Field label="IFSC">
                  <input value={seller.ifsc} onChange={updateSeller('ifsc')} maxLength={11} />
                </Field>
                <Field label="UPI ID">
                  <input value={seller.upiId} onChange={updateSeller('upiId')} placeholder="name@bank" />
                </Field>
              </div>
            </details>
          )}

          <div className="fig-remember">
            <label className="ett-checkbox-row">
              <input
                type="checkbox"
                checked={rememberSeller}
                onChange={(e) => setRememberSeller(e.target.checked)}
              />
              <span>Remember my business details in this browser</span>
            </label>
            <button type="button" className="fig-text-btn" onClick={clearSaved}>
              Clear saved details
            </button>
          </div>
        </div>

        <div className="ett-step-block">
          <span className="ett-step-badge">Step 2</span>
          <h2 className="ett-step-title">{doc.partyStepTitle}</h2>
          <div className="fig-grid">
            <Field label={`${doc.party} name`} wide>
              <input value={buyer.name} onChange={updateBuyer('name')} placeholder={doc.partyPlaceholder} />
            </Field>
            <Field label={`${doc.party} GSTIN (optional)`}>
              <input value={buyer.gstin} onChange={updateBuyer('gstin')} maxLength={15} aria-invalid={buyerGstinBad} />
            </Field>
            <Field label={`${doc.party} state`}>
              <StateSelect value={buyer.state} onChange={updateBuyer('state')} />
            </Field>
            <Field label={`${doc.party} address`} wide>
              <textarea rows={2} value={buyer.address} onChange={updateBuyer('address')} />
            </Field>
            <Field label={`${doc.party} phone`}>
              <input value={buyer.phone} onChange={updateBuyer('phone')} inputMode="tel" />
            </Field>
            <Field label={doc.numberLabel}>
              <input value={meta.number} onChange={updateMeta('number')} />
            </Field>
            <Field label={doc.dateLabel}>
              <input type="date" value={meta.date} onChange={updateMeta('date')} />
            </Field>
            <Field label={doc.dueLabel}>
              <input type="date" value={meta.dueDate} onChange={updateMeta('dueDate')} />
            </Field>
            <Field label="Place of supply" wide>
              <StateSelect
                value={meta.placeOfSupply}
                onChange={updateMeta('placeOfSupply')}
                placeholder={isPo ? 'Same as your state' : 'Same as customer state'}
              />
            </Field>
          </div>
          {buyerGstinBad && (
            <p className="fig-hint fig-hint--warn">The {partyLower} GSTIN does not look right. Check it once.</p>
          )}
          <p className="fig-hint">{taxHint}</p>
        </div>

        <div className="ett-step-block">
          <span className="ett-step-badge">Step 3</span>
          <h2 className="ett-step-title">Items</h2>
          <div className="fig-items">
            {items.map((item, idx) => {
              const line = calc.lines[idx];
              return (
                <div className="fig-item" key={item.id}>
                  <div className="fig-item-head">
                    <span className="fig-item-num tabular-nums">Item {idx + 1}</span>
                    <button
                      type="button"
                      className="fig-icon-btn"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove item ${idx + 1}`}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="fig-item-grid">
                    <Field label="Item name" wide>
                      <input value={item.name} onChange={updateItem(item.id, 'name')} placeholder={doc.itemPlaceholder} />
                    </Field>
                    <Field label="HSN/SAC">
                      <input value={item.hsn} onChange={updateItem(item.id, 'hsn')} inputMode="numeric" />
                    </Field>
                    <Field label="Qty">
                      <input
                        value={item.qty}
                        onChange={updateItem(item.id, 'qty')}
                        inputMode="decimal"
                        className="tabular-nums"
                      />
                    </Field>
                    <Field label="Unit">
                      <select value={item.unit} onChange={updateItem(item.id, 'unit')} className="fig-select">
                        {UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Rate (₹, before GST)">
                      <input
                        value={item.rate}
                        onChange={updateItem(item.id, 'rate')}
                        inputMode="decimal"
                        className="tabular-nums"
                      />
                    </Field>
                    <Field label="Discount %">
                      <input
                        value={item.discount}
                        onChange={updateItem(item.id, 'discount')}
                        inputMode="decimal"
                        className="tabular-nums"
                      />
                    </Field>
                    <Field label="GST %">
                      <select
                        value={item.gstRate}
                        onChange={updateItem(item.id, 'gstRate')}
                        className="fig-select tabular-nums"
                      >
                        {GST_RATES.map((r) => (
                          <option key={r} value={String(r)}>
                            {formatRateOption(r)}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <p className="fig-item-total tabular-nums">
                    Taxable {formatPaise(line.taxablePaise)} + GST {formatPaise(line.taxPaise)} ={' '}
                    <strong>{formatPaise(line.totalPaise)}</strong>
                  </p>
                </div>
              );
            })}
          </div>
          <button type="button" className="cta-btn cta-btn--secondary fig-add-btn" onClick={addItem}>
            <Plus size={16} aria-hidden="true" /> Add item
          </button>
        </div>

        <div className="ett-step-block">
          <span className="ett-step-badge">Step 4</span>
          <h2 className="ett-step-title">Notes and download</h2>
          <div className="fig-grid">
            <Field label="Notes" wide>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
            <Field label="Terms and conditions" wide>
              <textarea
                rows={2}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                placeholder={doc.termsPlaceholder}
              />
            </Field>
          </div>
          <label className="ett-checkbox-row fig-roundoff">
            <input type="checkbox" checked={roundOff} onChange={(e) => setRoundOff(e.target.checked)} />
            <span>Round off the total to the nearest rupee</span>
          </label>

          {formError && (
            <p className="ett-alert ett-alert--error" role="alert">
              {formError}
            </p>
          )}

          <div className="fig-actions">
            <button type="button" className="cta-btn cta-btn--primary" onClick={handleDownload}>
              <Download size={16} aria-hidden="true" /> Download PDF
            </button>
            <button type="button" className="cta-btn cta-btn--outline" onClick={startNew}>
              <RotateCcw size={16} aria-hidden="true" /> {doc.newLabel}
            </button>
          </div>
          <p className="fig-hint">
            Download opens your browser&rsquo;s print window. Choose <strong>Save as PDF</strong> as the
            printer. On a phone, use Share, then Print, then save.
          </p>
        </div>
      </div>

      <div className="fig-preview-col">
        <p className="fig-preview-label">
          Live preview <span className="tabular-nums">· Total {formatPaise(calc.totalPaise)}</span>
        </p>
        <DocumentSheet
          doc={doc}
          seller={seller}
          buyer={buyer}
          meta={meta}
          items={items}
          calc={calc}
          notes={notes}
          terms={terms}
          placeOfSupply={placeOfSupply}
        />
      </div>
    </div>
  );
}
