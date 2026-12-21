import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import Seo from '../components/Seo';
import Breadcrumb from '../components/Breadcrumb';
import WhatsAppCTA from '../components/WhatsAppCTA';
import CalendarCTA from '../components/CalendarCTA';
import FAQItem from '../components/FAQItem';
import Link from '../components/SiteLink.jsx';
import { breadcrumbSchema, faqPageSchema } from '../data/schema';
import { appLinks, contactInfo } from '../data/siteContent';
import { track } from '../lib/track';
import { whatsappHref } from '../lib/whatsapp';
import {
  DEFAULT_TALLY_SETTINGS,
  extractRowsFromMatrix,
  formatInrTotal,
  generatePartyMastersXml,
  generateVouchersXml,
  loadSheetJS,
  SAMPLE_INVOICE_ROWS,
  TEMPLATE_COLUMNS,
  triggerTextDownload,
  validateInvoices,
} from '../lib/excelToTally';

const ETT_SEO = {
  title: 'Free Excel to Tally Converter – Import Excel to Tally XML | Takkada',
  description:
    'Convert your Excel sales data into a Tally XML file in seconds. Free, works in your browser, and your file never leaves your device.',
  path: '/excel-to-tally',
};

const BREADCRUMB_TRAIL = [
  { name: 'Home', url: 'https://takkada.com/' },
  { name: 'Excel to Tally Converter', url: 'https://takkada.com/excel-to-tally/' },
];

const ETT_FAQS = [
  {
    q: 'Is this Excel to Tally converter free?',
    a: 'Yes. The Excel to Tally XML converter is completely free to use with no limits on the number of rows or files, no login, and no email gate.',
  },
  {
    q: 'Does it work with both TallyPrime and Tally ERP 9?',
    a: 'Yes. The generated Tally XML file follows standard ENVELOPE, VOUCHER, and ALLLEDGERENTRIES tags in Accounting Voucher View, so you can import it into both TallyPrime and Tally ERP 9.',
  },
  {
    q: 'Is my sales data uploaded anywhere?',
    a: 'No. Your Excel or CSV sheet stays inside your browser tab on your device. All parsing, total checks, and XML creation happen locally in memory with zero server uploads.',
  },
  {
    q: 'Why did my Excel to Tally import fail?',
    a: 'Most import failures happen when a ledger name (such as Sales, CGST, SGST, IGST, or a party name) does not match Tally character for character, when Educational mode restricts dates to the 1st, 2nd, or 31st, or when voucher totals do not balance cleanly.',
  },
  {
    q: 'Can I import purchase entries or other vouchers?',
    a: 'Support for purchase vouchers and additional voucher types is coming soon. Version 1 focuses on Sales Vouchers in Accounting Voucher mode. If you want automated purchase bill entry from supplier PDFs right now, Takkada also supports PDF purchase import into Tally.',
  },
];

const ETT_APP_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': 'https://takkada.com/excel-to-tally/#app',
  name: 'Takkada Free Excel to Tally Converter',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web browser',
  url: 'https://takkada.com/excel-to-tally/',
  description:
    'Free browser-only tool that converts Excel sales invoices into TallyPrime and Tally ERP 9 XML files locally on your device.',
  publisher: { '@id': 'https://takkada.com/#organization' },
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'INR',
  },
};

function buildSampleCsv() {
  const quoteCsv = (val) => {
    const str = String(val ?? '');
    if (/[,"\n]/.test(str)) return `"${str.replaceAll('"', '""')}"`;
    return str;
  };
  return [TEMPLATE_COLUMNS, ...SAMPLE_INVOICE_ROWS]
    .map((row) => row.map(quoteCsv).join(','))
    .join('\n');
}

export default function ExcelToTally() {
  const fileInputRef = useRef(null);
  const [settings, setSettings] = useState(DEFAULT_TALLY_SETTINGS);
  const [createPartyLedgers, setCreatePartyLedgers] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [fileName, setFileName] = useState('');
  const [validRows, setValidRows] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [downloadedInfo, setDownloadedInfo] = useState(null);
  const [faqIndex, setFaqIndex] = useState(-1);

  const faqSchemaItems = ETT_FAQS.map((item) => ({ question: item.q, answer: item.a }));

  const updateSetting = (key) => (e) => {
    const value = e.target.value;
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleDownloadTemplate = async () => {
    track('template_downloaded', { page: 'excel-to-tally' });
    try {
      const XLSX = await loadSheetJS();
      const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_COLUMNS, ...SAMPLE_INVOICE_ROWS]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Sales Invoices');
      XLSX.writeFile(wb, 'takkada-sales-template.xlsx');
    } catch {
      triggerTextDownload('takkada-sales-template.csv', buildSampleCsv(), 'text/csv;charset=utf-8');
    }
  };

  const processFile = async (file) => {
    if (!file) return;
    setParsing(true);
    setParseError('');
    setDownloadedInfo(null);
    setFileName(file.name);

    try {
      const XLSX = await loadSheetJS();
      const buffer =
        typeof file.arrayBuffer === 'function'
          ? await file.arrayBuffer()
          : await new Response(file).arrayBuffer();
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      // Pass raw: true for CSV files so SheetJS keeps "01-12-2026" as text rather
      // than auto-parsing it as a US MM-DD-YYYY date before our parser runs.
      const readOptions =
        ext === 'csv'
          ? { type: 'array', cellDates: false, raw: true }
          : { type: 'array', cellDates: false };
      const workbook = XLSX.read(buffer, readOptions);
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setValidRows([]);
        setValidationErrors([
          {
            rowNumber: 1,
            invoiceNo: '—',
            errorType: 'empty_workbook',
            message: 'The uploaded file has no worksheets.',
          },
        ]);
        track('validation_failed', { error_type: 'empty_workbook' });
        return;
      }

      const matrix = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheetName], {
        header: 1,
        defval: '',
        blankrows: false,
      });

      track('file_uploaded', { file_ext: ext, raw_rows: Math.max(0, matrix.length - 1) });

      const extracted = extractRowsFromMatrix(matrix);
      if (!extracted.headersFound) {
        const msg = `Missing required columns: ${extracted.missingColumns.join(', ')}. Download the sample Excel template to match the column names.`;
        setValidRows([]);
        setValidationErrors([
          {
            rowNumber: 1,
            invoiceNo: '—',
            errorType: 'missing_columns',
            message: msg,
          },
        ]);
        track('validation_failed', { error_type: 'missing_columns' });
        return;
      }

      if (extracted.rows.length === 0) {
        setValidRows([]);
        setValidationErrors([
          {
            rowNumber: 2,
            invoiceNo: '—',
            errorType: 'empty_rows',
            message: 'No invoice rows found beneath the header row.',
          },
        ]);
        track('validation_failed', { error_type: 'empty_rows' });
        return;
      }

      const { validRows: valid, errors } = validateInvoices(extracted.rows);
      if (errors.length > 0) {
        setValidRows([]);
        setValidationErrors(errors);
        const errorTypes = [...new Set(errors.map((e) => e.errorType))].join(',');
        track('validation_failed', { error_type: errorTypes, error_count: errors.length });
        return;
      }

      setValidRows(valid);
      setValidationErrors([]);
    } catch (err) {
      setValidRows([]);
      setValidationErrors([]);
      setParseError(
        err?.message || 'Could not read that file. Make sure it is a valid .xlsx, .xls, or .csv sheet.'
      );
      track('validation_failed', { error_type: 'parse_error' });
    } finally {
      setParsing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const handleDownloadVouchersXml = () => {
    if (validRows.length === 0) return;
    const xml = generateVouchersXml(validRows, settings);
    triggerTextDownload('takkada-sales-vouchers.xml', xml);
    const totalCents = validRows.reduce((sum, r) => sum + r.totalCents, 0);
    track('xml_downloaded', {
      kind: 'vouchers',
      voucher_count: validRows.length,
      include_masters: createPartyLedgers,
    });
    setDownloadedInfo({
      count: validRows.length,
      totalFormatted: formatInrTotal(totalCents),
      hasMasters: createPartyLedgers,
    });
  };

  const handleDownloadMastersXml = () => {
    if (validRows.length === 0) return;
    const xml = generatePartyMastersXml(validRows, settings.companyName);
    triggerTextDownload('takkada-party-masters.xml', xml);
    track('xml_downloaded', {
      kind: 'masters',
      voucher_count: validRows.length,
    });
  };

  const totalCents = validRows.reduce((sum, r) => sum + r.totalCents, 0);
  const uniquePartyCount = new Set(validRows.map((r) => r.partyName)).size;

  return (
    <div className="ett-page">
      <Seo
        title={ETT_SEO.title}
        description={ETT_SEO.description}
        path={ETT_SEO.path}
        schemas={[
          ETT_APP_SCHEMA,
          faqPageSchema(faqSchemaItems),
          breadcrumbSchema(BREADCRUMB_TRAIL),
        ]}
      />

      {/* ── Top Band & Tool Workspace ── */}
      <section className="ett-hero">
        <div className="container">
          <Breadcrumb trail={BREADCRUMB_TRAIL} />

          <div className="ett-hero-head">
            <span className="section-label">Free Tally XML Tool</span>
            <h1 className="ett-hero-title">Free Excel to Tally Converter</h1>
            <p className="ett-hero-sub">
              Convert your Excel sales invoices into a ready-to-import Tally XML file right inside
              your browser. No backend, no signup, and your spreadsheet never leaves your device.
            </p>
            <div className="ett-trust-chips">
              <span className="ett-chip">
                <Lock size={14} aria-hidden="true" /> Runs 100% in browser
              </span>
              <span className="ett-chip">
                <ShieldCheck size={14} aria-hidden="true" /> Zero uploads
              </span>
              <span className="ett-chip">Sales Vouchers (Accounting Mode)</span>
            </div>
          </div>

          <div className="ett-tool-card">
            {/* Step 1: Sample template */}
            <div className="ett-step-block">
              <div className="ett-step-head">
                <div>
                  <span className="ett-step-badge tabular-nums">Step 1</span>
                  <h2 className="ett-step-title">Prepare your sales sheet</h2>
                  <p className="ett-step-desc">
                    Use one row per invoice with these columns:{' '}
                    <code>{TEMPLATE_COLUMNS.join(' | ')}</code>
                  </p>
                </div>
                <button
                  type="button"
                  className="cta-btn cta-btn--secondary ett-template-btn"
                  onClick={handleDownloadTemplate}
                >
                  <Download size={16} aria-hidden="true" /> Download sample Excel template
                </button>
              </div>
            </div>

            {/* Step 2: Tally Company & Ledger Settings */}
            <div className="ett-step-block">
              <div className="ett-step-head ett-step-head--stack">
                <span className="ett-step-badge tabular-nums">Step 2</span>
                <h2 className="ett-step-title">Match your Tally ledger names</h2>
                <p className="ett-step-desc">
                  Tally requires exact ledger names. Keep these defaults or change them to match
                  your company.
                </p>
              </div>

              <div className="ett-settings-grid">
                <label className="ett-field ett-field--wide">
                  <span>Tally company name (recommended)</span>
                  <input
                    type="text"
                    value={settings.companyName}
                    onChange={updateSetting('companyName')}
                    placeholder="Exact company name in Tally (leave blank for active company)"
                  />
                </label>

                <label className="ett-field">
                  <span>Voucher type name</span>
                  <input
                    type="text"
                    value={settings.voucherTypeName}
                    onChange={updateSetting('voucherTypeName')}
                  />
                </label>

                <label className="ett-field">
                  <span>Sales ledger</span>
                  <input
                    type="text"
                    value={settings.salesLedger}
                    onChange={updateSetting('salesLedger')}
                  />
                </label>

                <label className="ett-field">
                  <span>CGST ledger</span>
                  <input
                    type="text"
                    value={settings.cgstLedger}
                    onChange={updateSetting('cgstLedger')}
                  />
                </label>

                <label className="ett-field">
                  <span>SGST ledger</span>
                  <input
                    type="text"
                    value={settings.sgstLedger}
                    onChange={updateSetting('sgstLedger')}
                  />
                </label>

                <label className="ett-field">
                  <span>IGST ledger</span>
                  <input
                    type="text"
                    value={settings.igstLedger}
                    onChange={updateSetting('igstLedger')}
                  />
                </label>

                <label className="ett-field">
                  <span>Round off ledger</span>
                  <input
                    type="text"
                    value={settings.roundOffLedger}
                    onChange={updateSetting('roundOffLedger')}
                  />
                </label>
              </div>
            </div>

            {/* Step 3: Upload & Validate */}
            <div className="ett-step-block">
              <div className="ett-step-head ett-step-head--stack">
                <span className="ett-step-badge tabular-nums">Step 3</span>
                <h2 className="ett-step-title">Upload your Excel or CSV file</h2>
                <p className="ett-step-desc">
                  Accepts <code>.xlsx</code>, <code>.xls</code>, and <code>.csv</code>. Every row is
                  validated before XML generation.
                </p>
              </div>

              <div
                className="ett-dropzone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="ett-file-input"
                  aria-label="Upload Excel or CSV file"
                />
                <FileSpreadsheet size={28} aria-hidden="true" className="ett-dropzone-icon" />
                <p className="ett-dropzone-text">
                  {parsing
                    ? 'Reading spreadsheet inside your browser...'
                    : fileName
                      ? `Loaded: ${fileName}`
                      : 'Choose an Excel (.xlsx / .xls) or CSV file, or drag it here'}
                </p>
                <button
                  type="button"
                  className="cta-btn cta-btn--primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={parsing}
                >
                  <Upload size={16} aria-hidden="true" />{' '}
                  {fileName ? 'Upload another file' : 'Upload Excel / CSV'}
                </button>
              </div>

              {parseError && (
                <div className="ett-alert ett-alert--error" role="alert">
                  <AlertCircle size={18} aria-hidden="true" />
                  <span>{parseError}</span>
                </div>
              )}

              {validationErrors.length > 0 && (
                <div className="ett-errors-panel" role="alert">
                  <div className="ett-alert ett-alert--error">
                    <AlertCircle size={18} aria-hidden="true" />
                    <span>
                      Found <strong className="tabular-nums">{validationErrors.length}</strong>{' '}
                      validation {validationErrors.length === 1 ? 'issue' : 'issues'}. Fix these
                      rows in your sheet and upload again before downloading XML.
                    </span>
                  </div>

                  <div className="ett-table-wrap">
                    <table className="ett-error-table">
                      <thead>
                        <tr>
                          <th>Row</th>
                          <th>Invoice No</th>
                          <th>Problem</th>
                        </tr>
                      </thead>
                      <tbody>
                        {validationErrors.map((err, idx) => (
                          <tr key={`${err.rowNumber}-${err.errorType}-${idx}`}>
                            <td className="tabular-nums">{err.rowNumber}</td>
                            <td>{err.invoiceNo}</td>
                            <td>{err.message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {validRows.length > 0 && validationErrors.length === 0 && (
                <div className="ett-ready-panel">
                  <div className="ett-summary-box">
                    <CheckCircle2 size={20} aria-hidden="true" className="ett-ok-icon" />
                    <div className="ett-summary-copy">
                      <strong>Validation passed. Ready to export XML.</strong>
                      <p className="tabular-nums">
                        {validRows.length} {validRows.length === 1 ? 'voucher' : 'vouchers'} &middot;{' '}
                        Total value {formatInrTotal(totalCents)} &middot; {uniquePartyCount}{' '}
                        {uniquePartyCount === 1 ? 'party' : 'parties'}
                      </p>
                    </div>
                  </div>

                  <label className="ett-checkbox-row">
                    <input
                      type="checkbox"
                      checked={createPartyLedgers}
                      onChange={(e) => setCreatePartyLedgers(e.target.checked)}
                    />
                    <span>
                      Also create party ledgers (downloads a separate Masters XML under Sundry
                      Debtors with GSTIN if provided)
                    </span>
                  </label>

                  <div className="ett-download-actions">
                    <button
                      type="button"
                      className="cta-btn cta-btn--primary"
                      onClick={handleDownloadVouchersXml}
                    >
                      <Download size={16} aria-hidden="true" /> Download Tally XML
                    </button>

                    {createPartyLedgers && (
                      <button
                        type="button"
                        className="cta-btn cta-btn--secondary"
                        onClick={handleDownloadMastersXml}
                      >
                        <Download size={16} aria-hidden="true" /> Download Party Masters XML
                      </button>
                    )}
                  </div>
                </div>
              )}

              {downloadedInfo && (
                <div className="ett-post-download">
                  <h3 className="ett-post-title">How to import your XML into Tally now</h3>
                  <div className="ett-import-grid">
                    {downloadedInfo.hasMasters && (
                      <div className="ett-import-box ett-import-box--note">
                        <h4>First: Import Party Masters XML</h4>
                        <p>
                          In TallyPrime press <strong>Alt+O &gt; Import &gt; Masters</strong> (or in
                          Tally ERP 9 go to <strong>Gateway of Tally &gt; Import of Data &gt; Masters</strong>)
                          and select <code>takkada-party-masters.xml</code> before importing
                          transactions.
                        </p>
                      </div>
                    )}
                    <div className="ett-import-box">
                      <h4>TallyPrime</h4>
                      <p>
                        Press <strong>Alt+O &gt; Import &gt; Transactions</strong>, choose{' '}
                        <code>takkada-sales-vouchers.xml</code>, and accept the import.
                      </p>
                    </div>
                    <div className="ett-import-box">
                      <h4>Tally ERP 9</h4>
                      <p>
                        Open <strong>Gateway of Tally &gt; Import of Data &gt; Vouchers</strong>,
                        enter the full file path to <code>takkada-sales-vouchers.xml</code>, and
                        press Enter.
                      </p>
                    </div>
                  </div>

                  <div className="ett-cta-box">
                    <div className="ett-cta-copy">
                      <span className="ett-cta-eyebrow">Take your Tally everywhere</span>
                      <h3>Use Tally on your mobile – Download Takkada</h3>
                      <p>
                        Create bills, check 20+ reports, monitor stock, send WhatsApp reminders, and
                        sync straight into your Tally.
                      </p>
                    </div>
                    <div className="ett-cta-actions">
                      <div className="ett-store-row">
                        <a
                          href={appLinks.playStore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="footer-store-badge"
                          aria-label="Get it on Google Play"
                          onClick={() => track('cta_download_app', { store: 'play_store' })}
                        >
                          <svg width="138" height="40" viewBox="0 0 152 44" aria-hidden="true">
                            <rect
                              x="0.75"
                              y="0.75"
                              width="150.5"
                              height="42.5"
                              rx="7.25"
                              fill="#000000"
                              stroke="#A6A6A6"
                              strokeWidth="1.5"
                            />
                            <g transform="translate(12, 9)">
                              <path
                                d="M1.1 0.5C0.8 0.8 0.6 1.3 0.6 2v22c0 .7.2 1.2.5 1.5l.1.1 12.3-12.3v-.3L1.2.4l-.1.1z"
                                fill="#4285F4"
                              />
                              <path
                                d="M17.6 17.4l-4.1-4.1v-.3l4.1-4.1.1.1 4.9 2.8c1.4.8 1.4 2.1 0 2.9l-4.9 2.8-.1-.1z"
                                fill="#FBBC05"
                              />
                              <path
                                d="M17.7 17.3L13.5 13.1 1.1 25.5c.5.5 1.2.5 2.1.1l14.5-8.3"
                                fill="#EA4335"
                              />
                              <path
                                d="M17.7 8.9L3.2.6C2.3.1 1.6.2 1.1.7l12.4 12.4 4.2-4.2z"
                                fill="#34A853"
                              />
                            </g>
                            <text
                              x="41"
                              y="15.5"
                              fill="#FFFFFF"
                              fontFamily="var(--font-sans)"
                              fontSize="8.8"
                              fontWeight="600"
                              letterSpacing="0.5"
                            >
                              GET IT ON
                            </text>
                            <text
                              x="40.5"
                              y="31.5"
                              fill="#FFFFFF"
                              fontFamily="var(--font-sans)"
                              fontSize="16"
                              fontWeight="600"
                              letterSpacing="-0.2"
                            >
                              Google Play
                            </text>
                          </svg>
                        </a>
                        <a
                          href={appLinks.appStore}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="footer-store-badge"
                          aria-label="Available on the App Store"
                          onClick={() => track('cta_download_app', { store: 'app_store' })}
                        >
                          <svg width="138" height="40" viewBox="0 0 152 44" aria-hidden="true">
                            <rect
                              x="0.75"
                              y="0.75"
                              width="150.5"
                              height="42.5"
                              rx="7.25"
                              fill="#000000"
                              stroke="#A6A6A6"
                              strokeWidth="1.5"
                            />
                            <path
                              transform="translate(13, 8.5) scale(1.1)"
                              fill="#FFFFFF"
                              d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
                            />
                            <text
                              x="43"
                              y="15"
                              fill="#FFFFFF"
                              fontFamily="var(--font-sans)"
                              fontSize="8.8"
                              fontWeight="500"
                              letterSpacing="0.2"
                            >
                              Available on the
                            </text>
                            <text
                              x="42.5"
                              y="31.5"
                              fill="#FFFFFF"
                              fontFamily="var(--font-sans)"
                              fontSize="16.5"
                              fontWeight="600"
                              letterSpacing="-0.2"
                            >
                              App Store
                            </text>
                          </svg>
                        </a>
                      </div>
                      <div className="ett-cta-buttons">
                        <CalendarCTA
                          context="excel-to-tally"
                          buttonVariant="dark"
                          onClick={() => track('cta_book_demo', { cta_context: 'excel-to-tally' })}
                        >
                          Book a demo
                        </CalendarCTA>
                        <WhatsAppCTA
                          context="excel-to-tally"
                          variant="primary"
                          onClick={() => track('cta_whatsapp', { cta_context: 'excel-to-tally' })}
                        >
                          Chat on WhatsApp ({contactInfo.phone})
                        </WhatsAppCTA>
                      </div>
                      <p className="ett-error-wa-note">
                        Import failed?{' '}
                        <a
                          href={whatsappHref('excel-to-tally-error')}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            track('cta_whatsapp', { cta_context: 'excel-to-tally-error' })
                          }
                        >
                          Send us the error on WhatsApp.
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Educational Guide (~1,000 words, pre-rendered for Search & Visitors) ── */}
      <article className="ett-guide-section">
        <div className="container ett-guide-container">
          <section className="ett-guide-block">
            <h2 className="ett-section-heading">How to import Excel to Tally (step by step)</h2>
            <p>
              Businesses migrating from older billing software, distributors entering month-end
              retailer bills, and accountants cleaning up GST registers often keep invoice tables in
              spreadsheets first. Performing an <strong>excel to tally import</strong> manually by
              retyping hundreds of bills into TallyPrime or Tally ERP 9 wastes hours and invites
              typing errors. A browser-based <strong>excel to tally converter</strong> turns your
              spreadsheet rows into structured <strong>xml for tally</strong> so Tally reads every
              bill directly.
            </p>
            <ol className="ett-guide-steps">
              <li>
                <strong>Download the sample Excel template:</strong> Click{' '}
                <em>Download sample Excel template</em> above to get the exact 10 columns expected by
                the converter: Invoice No, Date (DD-MM-YYYY), Party Name, Party GSTIN (optional),
                Taxable Value, CGST, SGST, IGST, Round Off, and Invoice Total. Keep one invoice per
                row.
              </li>
              <li>
                <strong>Match your Tally ledger names:</strong> Open your company in Tally and check
                how your Sales, CGST, SGST, IGST, and Round Off ledgers are spelled. Enter those
                exact names and your Tally Company Name in the settings panel.
              </li>
              <li>
                <strong>Upload and validate in your browser:</strong> Select your{' '}
                <code>.xlsx</code>, <code>.xls</code>, or <code>.csv</code> sheet. Every row is
                checked locally inside your browser tab for missing fields, invalid dates, mixed
                CGST/IGST entries, and mismatched invoice totals before generating XML.
              </li>
              <li>
                <strong>Create missing customer ledgers if needed:</strong> If any customers from
                your Excel sheet do not exist under Sundry Debtors in Tally yet, tick{' '}
                <em>Also create party ledgers</em> to download a separate Masters XML first.
              </li>
              <li>
                <strong>Import into TallyPrime or Tally ERP 9:</strong> Open your target company in
                Tally. If you downloaded Party Masters XML, import Masters first. Then import{' '}
                <code>takkada-sales-vouchers.xml</code> via <strong>Alt+O &gt; Import &gt;
                Transactions</strong> in TallyPrime or <strong>Gateway of Tally &gt; Import of Data
                &gt; Vouchers</strong> in Tally ERP 9.
              </li>
            </ol>
          </section>

          <section className="ett-guide-block">
            <h2 className="ett-section-heading">Excel to Tally XML format explained</h2>
            <p>
              Tally cannot natively open a raw <code>.xlsx</code> file as accounting vouchers.
              Instead, Tally relies on an XML envelope structure rooted at{' '}
              <code>&lt;ENVELOPE&gt;</code> with <code>&lt;TALLYREQUEST&gt;Import Data&lt;/TALLYREQUEST&gt;</code>.
              Inside <code>&lt;BODY&gt;&lt;IMPORTDATA&gt;</code>, a <code>&lt;REQUESTDESC&gt;</code>{' '}
              block sets <code>&lt;REPORTNAME&gt;Vouchers&lt;/REPORTNAME&gt;</code> and targets your
              active company via <code>&lt;SVCURRENTCOMPANY&gt;</code>.
            </p>
            <p>
              Each invoice row becomes one <code>&lt;TALLYMESSAGE&gt;</code> containing a{' '}
              <code>&lt;VOUCHER&gt;</code> element in <code>Accounting Voucher View</code>. Tally
              stores dates strictly as <code>YYYYMMDD</code> (for example, 01-12-2026 becomes{' '}
              <code>20261201</code>) and follows a sign convention inside{' '}
              <code>&lt;ALLLEDGERENTRIES.LIST&gt;</code> that catches many manual scripts off guard:
            </p>
            <ul>
              <li>
                <strong>Party debit entry:</strong> The customer ledger carries{' '}
                <code>ISDEEMEDPOSITIVE</code> set to <code>Yes</code> and a{' '}
                <strong>negative</strong> <code>AMOUNT</code> equal to <code>-Invoice Total</code>.
              </li>
              <li>
                <strong>Sales, GST, and Round Off entries:</strong> Each positive credit ledger
                entry carries <code>ISDEEMEDPOSITIVE</code> set to <code>No</code>, while any
                negative Round Off reduction carries <code>ISDEEMEDPOSITIVE</code> set to{' '}
                <code>Yes</code> with a negative <code>AMOUNT</code>.
              </li>
              <li>
                <strong>Zero-sum balance &amp; XML escaping:</strong> Every voucher&rsquo;s ledger
                entries must add up to zero to two decimal places, and special characters like{' '}
                <code>&amp;</code> in party names such as &ldquo;M/s A &amp; B Distributors&rdquo;
                must be escaped as <code>&amp;amp;</code> so Tally&rsquo;s XML parser does not stop
                mid-import.
              </li>
            </ul>
            <p>
              When generating <strong>excel to tally xml</strong> manually with formulas or Python
              scripts, a single unescaped ampersand or one-paisa rounding mismatch causes Tally to
              reject the entire import silently into <code>Tally.imp</code>. Running built-in row
              validation beforehand eliminates both issues before you open Tally.
            </p>
          </section>

          <section className="ett-guide-block">
            <h2 className="ett-section-heading">
              Why use a converter instead of Excel to Tally software
            </h2>
            <p>
              Search for <strong>excel to tally software</strong> and you will find desktop Windows
              utilities asking for annual licences, ODBC driver setup, Excel macro security changes,
              or uploading your private GST sales register to an external cloud dashboard. Those
              heavy utilities are often overkill when you simply want to move a sales spreadsheet
              into Tally cleanly.
            </p>
            <p>
              An <strong>excel to tally free</strong> web converter handles the conversion step
              without installing unknown macros or handing over customer GST data to a third-party
              server:
            </p>
            <ul>
              <li>
                <strong>Your financial file stays on your machine:</strong> All parsing and XML
                generation run inside your browser memory, so confidential party names, rates, and
                turnovers never cross the network.
              </li>
              <li>
                <strong>Works on Windows, Mac, or mobile:</strong> Prepare the{' '}
                <strong>xml for tally</strong> anywhere, share the XML over WhatsApp or Drive to
                your office PC, and run the import in under a minute.
              </li>
              <li>
                <strong>Zero setup friction:</strong> No login walls, no trial watermarks, and no
                per-voucher credits for importing standard sales invoices in accounting mode.
              </li>
            </ul>
            <p>
              And once your books are up to date in Tally, if you want to create invoices, track
              stock, check <Link to="/tally-reports-on-mobile">20+ Tally reports on mobile</Link>,
              automate WhatsApp reminders, or <Link to="/import-purchase-from-pdf">import supplier
              purchase PDFs</Link> on a daily basis,{' '}
              <Link to="/tally-on-mobile">Takkada connects directly to your Tally PC</Link>.
            </p>
          </section>

          <section className="ett-guide-block">
            <h2 className="ett-section-heading">
              Common Excel to Tally import errors and fixes
            </h2>
            <p>
              If Tally logs an error inside <code>Tally.imp</code> during an{' '}
              <strong>excel to tally import</strong>, one of these four causes is almost always
              behind it:
            </p>
            <div className="ett-errors-guide-grid">
              <div className="ett-error-guide-card">
                <h3>1. Ledger name not found</h3>
                <p>
                  Tally refuses any voucher referencing a party, Sales, CGST, SGST, IGST, or Round
                  Off ledger that does not already exist in the company, even if only capitalization
                  or a space differs. Copy the exact ledger names into Step 2 above, or tick{' '}
                  <em>Also create party ledgers</em> and import the Masters XML first.
                </p>
              </div>
              <div className="ett-error-guide-card">
                <h3>2. Wrong date or Tally Educational mode</h3>
                <p>
                  Tally in Educational mode only allows voucher dates on the{' '}
                  <strong className="tabular-nums">1st, 2nd, and 31st</strong> of any month. Any
                  other date (such as 15-12-2026) is rejected until a licensed Tally serial is
                  active. Also verify your financial year period in Tally covers every invoice date.
                </p>
              </div>
              <div className="ett-error-guide-card">
                <h3>3. Voucher type missing</h3>
                <p>
                  If your company uses a custom voucher name like <em>Tax Invoice</em> or{' '}
                  <em>GST Sales</em> instead of the default <em>Sales</em>, update the Voucher type
                  name in Step 2 so Tally routes every row into the right register.
                </p>
              </div>
              <div className="ett-error-guide-card">
                <h3>4. Amounts not balancing</h3>
                <p>
                  Tally rejects any voucher where debit and credit lines differ by even{' '}
                  <span className="tabular-nums">0.01</span>. Check that{' '}
                  <code>Taxable Value + CGST + SGST + IGST + Round Off = Invoice Total</code> on
                  every row and that IGST is never combined with CGST/SGST on the same invoice.
                </p>
              </div>
            </div>
          </section>

          <section className="ett-guide-block" id="faq">
            <h2 className="ett-section-heading">FAQs</h2>
            <div className="faq-list ett-faq-list">
              {ETT_FAQS.map((item, idx) => (
                <FAQItem
                  key={item.q}
                  item={{ question: item.q, answer: item.a }}
                  isOpen={faqIndex === idx}
                  onToggle={() => setFaqIndex(faqIndex === idx ? -1 : idx)}
                />
              ))}
            </div>
          </section>

          <p className="ett-disclaimer">
            Takkada is not affiliated with Tally Solutions Pvt. Ltd.
          </p>
        </div>
      </article>
    </div>
  );
}
