# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

docs/REPO-MAP.md is the repo map — read it before exploring, update it in the same commit when you change structure, commands, or conventions.

## 1. Product one-liner

Takkada is Tally on mobile: the distributor's existing Tally on the phone and in a browser, covering the whole business-accounting day. Billing with e-invoice and e-way bill, 20+ reports, stock, orders and challans, salesman visits, dispatch loading, WhatsApp invoices and reminders, and UPI collection, with every entry posting back into Tally.

Positioning rule (operator, 2026-11-03): lead with Tally on mobile and the whole day of work. Payments and collection are one feature, never the defining one. Do not describe Takkada as a "collection app", "receivables app" or "collection layer", and do not lead a page, title, meta description or schema description with getting paid, collections or reconciliation. A page *about* reminders or UPI may stay on that topic; it still defines Takkada as Tally on mobile. The canonical one-line definition lives in `ORGANIZATION_DESCRIPTION` in `src/data/schema.js` and the `llms.txt` header in `scripts/generate-llms-txt.mjs`.

## 2. Primary ICP

Indian offline distributors and wholesalers using Tally. Typically 5–50 person businesses, family-run, ₹2cr to ₹200cr annual turnover, serving 30–300 retail parties, typically on 30–90 day credit terms.

Four sub-ICPs:
- Owners who want reports, stock and outstanding on the phone (no voucher creation)
- Accountants and operators who need voucher creation on mobile
- Field-billing distributors (e-invoice, e-way bill and WhatsApp dispatch from the phone)
- Team-based distributors needing role-based access for multiple salesmen

## 3. Pricing (GST extra on all prices, annual per-customer MRP)

Rate card rebuilt 2026-07-25 to anchor against Livekeeping's ₹3,000 / ₹5,000 / ₹7,000 ladder. The live source of truth is `pricing` in `src/data/siteContent.js`; this section mirrors it and `src/data/schema.test.js` pins it. Every price string on the site is derived from `annualPrice` through `formatInr` / `planPricing` — never hand-write a rupee figure into a component.

Plans (ladder rebuilt 2026-10-04, plan 2026-10-04-002):
- **Momentum: ₹4,500.** The entry plan. Read the books on mobile (receivables, automated WhatsApp reminders, ledger/invoice share by hand, 20+ reports, MIS reports (Reports +), role-based access, unlimited companies, 1 user) plus voucher creation and editing from the phone, delivery challans, sales orders, custom invoice PDF template.
- **Assurance: ₹6,480.** Adds Web view (Takkada in a computer browser), Auto Invoice Dispatch, and E-Invoice (IRN + QR) and E-Way Bill generation from the phone, written back into Tally against the same voucher. (Web view and Auto Invoice Dispatch moved here from Momentum/Copilot per the partner price list of 2026-10-25; site aligned 2026-11-01.)
- **Copilot: ₹9,000** (raised from ₹8,500 on 2026-10-04, Ronak). Import from PDF, bank statement import, Dispatch Load, Team Sales field visit check-in/check-out. (Reports + and role-based access moved to Momentum 2026-11-01: open on every plan, partner plan 2026-11-01-002 R6.) This is the highlighted "Most Popular" card.
- **Enterprise: ₹24,000.** Badge "Most complete", not highlighted. Everything in Copilot plus any 4 small modules the customer picks (partner price list of 2026-10-25; site aligned 2026-11-01). Its own matrix group ("Modules you pick") is what makes the column differ from Copilot. It is not a fixed set and does NOT carry every module: big modules and anything beyond the 4 stay add-ons, so never write "every module" or "all modules" about it (`src/routes/__tests__/pricing-table.test.jsx` guards the homepage). The card line is "Everything in Copilot, plus any 4 small modules you pick, in one price." and the add-on strip is titled "Add-ons".

  Claims discipline: every capability row in the matrix was checked against prod `company_feature_entitlements` on 2026-07-25 (bank statement import 90 companies active, e-invoice/e-way 87, auto dispatch 58, PDF import 35, Reports + 23, payment collection 12); the Enterprise module rows were checked 2026-10-04 (billing_module 18, autoparts_billing 6, ladder_discount 2, schemes 4, scheme_credit_notes 13, recovery_followups 25, public_customer_ordering 33, ai_calling 2, own_whatsapp_number 24 active prod companies). `personal_order_links` is a new entitlement in plan 2026-10-04-002; the per-party links themselves already exist under `public_customer_ordering`. Capability claims only, never adoption claims. **Pending Orders stays out of the pricing matrix.** It was pulled on 2026-07-25 (zero active companies); re-verified 2026-08-03 it is a paid add-on active on 3 prod companies, so a capability claim (no adoption claim) is allowed on the homepage feature grid — but it is not a rate-card row. Re-check before adding any new row.

Retired plan names — do not reintroduce; `src/data/schema.test.js` asserts each stays absent: **Clarity** (₹2,900, retired from sale 2026-10-04; existing subscribers renew it through the partner config, the site never offers it), **View Only** (₹2,700), **Voucher Model**, **Collections Model**, **Full Access / Auto Dispatch** (₹8,499).

**3-year term: 25% off, billed once.** Per-year effective rates ₹3,375 / ₹4,860 / ₹6,750 / ₹18,000 (Copilot ₹20,250 billed once). The site defaults to the 3-year column (`pricing.defaultTerm`).

Add-ons: **add-ons never show a price on the site — partners quote them (ruled 2026-10-04).** `pricing.addons` items are `{ label, note }` with no `price` key, and the strip closes on one shared line, `pricing.addonsCta` ("Ask your partner for pricing"), plus a WhatsApp CTA. `src/data/rateCardSnapshot.json` carries `addons: {}` and lists every add-on key under `dashboardOnlyKeys`; `scripts/checkRateCardDrift.mjs` fails the build on any rupee figure on the homepage or refund policy that a plan cannot justify, so a typed add-on price anywhere there goes red. The list, in order: FMCG billing, Auto parts billing, Schemes, Ladder discount, Recovery dashboard, Customer order link, Personal party links, AI calling, Your own WhatsApp number, Payment Collection, Barcode labels (added 2026-10-25, operator-confirmed add-on on every plan), Proof of Delivery, Voucher names, Manufacturing (these three added 2026-11-01, partner plan 2026-11-01-002 U8), Stock Control (added 2026-11-05 with its feature page `/stock-control-tally`; feature key `stockout_control`), Desktop entry, Live tracking, Email invoices, Tally drafts (these four added 2026-11-05 with their feature pages, Ronak), Extra user. Grouped companies is not in this list: it is the `biggerSetups` card, "Per additional company". The WhatsApp 8,000-message pack was removed from the site on 2026-11-01 (operator direction); do not re-add it.
- Your own WhatsApp number: the note reads "You can send reminders from your own number." The "early access" wording and the guards that required it (`home-v3.test.jsx`, `schema.test.js`, `generate-llms-txt.test.mjs`) were removed on 2026-11-03 (operator direction); do not reintroduce them. Automatic WhatsApp reminders and Auto Invoice Dispatch go out from Takkada's common number as well as from the customer's own number (operator, 2026-11-03); never write that either one needs the own-number add-on.
- Extra device: removed 2026-08-12 — nothing in the product or the partner rate card sells a per-device price; it was drift, not an offer. Do not re-add without asking
- Extra business: removed from the public rate card 2026-08-04 (operator direction) — do not re-add without asking

Import from PDF, Auto Invoice Dispatch, Reports +, and the Salesman module are **no longer sold as add-ons**. Import from PDF and Team Sales are in Copilot, Auto Invoice Dispatch in Assurance, Reports + and role-based access on every plan.

**Bigger setups** (published on the public rate card 2026-08-11; the live source is `biggerSetups` in `src/data/siteContent.js`, pinned by `src/routes/__tests__/pricing-table.test.jsx`):
- **Consolidated reports across companies: custom pricing.** One combined view of receivables, sales and reports across every company the customer runs.

The self-hosting line (own server, one-time implementation plus yearly maintenance) was removed from the site in df3bef1; do not re-add it without asking.

The consolidated-reports line is operator-supplied (2026-08-06) and prints on slide 13 of `pitch-deck/takkada-product-deck-2026-08.html`; the site copy is adapted from that slide on purpose, so the deck prospect and the site prospect read the same offer. The flow is deck → site, not the reverse.

It is deliberately **not** a plan column and **not** a capability-matrix row: it is not priced per user. It closes the rate table as its own block. Do not "tidy" it into the matrix or the add-on list.

Claims discipline: a capability claim with **zero delivered deployments as of 2026-08-11**. No adoption language anywhere near it, and the first buyer is also the first implementation.

## 4. GTM motion

Reseller-led through the Tally partner network (~18,000 certified partners nationally). Partners earn recurring commission on every plan sold and every renewal, with the exact percentage confirmed in the partner agreement. Do not publish a fixed commission percentage on the public site; the agreement governs the commercials. Commissions paid 5th of every month via UPI. "First 3 customers done-with-you": Takkada handles the first three sales end-to-end for each new partner.

## 5. Voice and copy rules (strict)

Do:
- Lead with the specific behavior the product changes (invoice creation from the phone, WhatsApp auto-dispatch, the 9 PM reconciliation going away)
- Use rupee amounts, time savings, and party counts as proof points when true
- Write sentences a working distributor would say out loud. "bhai, statement bhej do", "baaki baad mein"
- Hinglish is acceptable when the audience is Tier 2/3; it reads as trustworthy, not try-hard
- Name what the product does not do when it clarifies scope

Don't:
- No em-dashes as stylistic breaks (use periods)
- No "Not X. Y." or "It is not X, it is Y" contrast structures (reads as AI-generated)
- No staccato three-word fragments for emphasis ("This. Changes. Everything." is banned)
- No framework name-dropping (no Thiel, no Moore, no blitzscaling)
- No cheap shots at competitors or the customer's current workflow
- No AI/roadmap promises that aren't shipped
- End sections with statements, not questions
- No vanity numbers. The one public scale figure is **100+ businesses** (platform-wide, founder-confirmed 2026-07-06). The monthly rupee volume was retired on 2026-09-18 and must not return. "~20" refers to paying Takkada customers and does not constrain site copy; do not "correct" the 100+ stat down to it. Beyond that one confirmed figure, do not invent numbers ("trusted by thousands" stays banned). If a claim isn't true, it goes on the editing floor. `scripts/checkRetiredClaims.mjs` runs in the `build` chain and keeps the retired figure out; `src/__tests__/claims-guard.test.js` exercises it.

Positioning guardrail: Tally is the neighbour, not the enemy. Takkada is built on top of Tally, not against it.

Lead-answer convention (blog posts): every `content/blog/*.md` post opens with a self-contained answer paragraph immediately under the title, before any `##` subheading. Target 134–167 words of prose (not a bullet list, not a "## Key Highlights" block) that answers the post's title question in the first one or two sentences, then completes the answer on its own. This is the passage AI-search engines lift as a citation, so it earns the front-loaded slot. The guard `scripts/checkLeadAnswer.mjs` (run via `npm run lint:content`, also wired into `npm run build`) hard-fails a post that opens with a list or heading and warns when the lead falls outside a 120–180-word band. Every post is enforced; the legacy grandfather list was backfilled and deleted on 2026-10-23, so do not reintroduce an exemption. When a post is meaningfully edited, bump its `updated:` frontmatter field so `dateModified` reflects the real edit (recency is a strong citation signal).

## 6. Design tokens (the live source of truth is `src/styles.css` `:root`; this section mirrors it)

The 2026-06-18 teardown defined one authoritative token layer in `src/styles.css` `:root`, and the 2026-09-18 revamp repainted it: the sage system is gone and the site now runs the app's **Marine** palette (`takkada/lib/theme/color_palettes.dart`). These values match `:root` exactly. If they ever diverge again, `:root` wins and this section must be re-synced. Typography is separate (section 7).

Brand marine:
- Primary, Tally blue: #006EA6 (`--color-primary`). Buttons, links, icons
- Navy: #1E3A6B (`--color-navy`); navy lift #2B5290 (`--color-navy-lift`)
- Deepest navy: #0F1F3D (`--color-primary-dark`, `--color-ink`, `--color-dark`, `--color-dark-bg`, `--color-on-container`). The hero band, the story band, the footer
- Primary light: #149EC2 (`--color-primary-light`, aliased by `--color-sage`)
- Accent: #9CCBEA (`--color-accent`, `--color-sage-light`). Emphasis and labels on navy; it clears AA on #0F1F3D
- Wash: #DCF2FB (`--color-wash`, aliased by `--color-sage-bg` and `--color-container`)
- Marigold highlight: #FCAF1B (`--color-highlight`)

The old sage token **names** survive as aliases for one release so every existing rule restyles without edits. The old sage **hexes** are gone, and `src/__tests__/brand-guard.test.js` fails the suite if #344E41 or any of its family reappears anywhere under `src/`.

Marigold rule: `--color-highlight` is the accent dot, the mono time label, the active-stop marker and the focus ring. It is never a button fill, a pill fill or a text background.

Soft tints (feature icon containers and pastel plates), all pale blues now:
- Mint #DCF2FB, Peach #EAF3F9, Rose #EEF5FA, Sky #DCF2FB, Sand #F7FAFC
- The token names (`--tint-peach` etc.) are kept for backward compatibility, and the values are marine tints. The warm peach/rose/sand pastels were a landing-only invention the app never used; do not reintroduce them.

Surfaces & text:
- Background: #F7FAFC · Surface: #EEF5FA (`--color-surface`, `--color-surface-variant`) · Surface alt: #EAF3F9 · White: #FFFFFF
- Paper: #FBF9F2 (`--color-paper`), used only by the invoice slip and the printed sheets
- Text primary: #0E1C2A · secondary: #44687D · muted: #8FB4C7 · on dark: #FFFFFF
- **Readable body copy uses `--color-text-secondary`.** `--color-text-muted` sits at about 2.2:1 on the page background, so it is decoration (a caption, a disabled state) and never prose a visitor has to read
- Border: #D4E6F0 (`--color-border`) · border light and hairline: #EAF3F9
- Success #059669 · Danger #DC2626 · Warning #D97706 (unchanged, same as the app)

Stamp inks, for the invoice slip and the features hub and nowhere else: `--stamp-blue` #1F5FBF, `--stamp-green` #0E8A5F, `--stamp-red` #C2372F, `--stamp-ink` #1D2433. The fourth is the plain black-ink stamp and carries its own token so the homepage and the hub hit the same ink.

Hero: a deep navy (#0F1F3D) band carrying the playable phone (`src/components/PlayablePhone.jsx`), six job buttons, and copy that swaps with the screen. The features hub and every feature page carry the same navy hero, so the fixed nav flips to white text with a white logo silhouette over all three until it scrolls, via `body:has(.home-v3 | .feature-hero | .features-hub-hero) .site-nav:not(.scrolled)` in `src/styles.css`.

Radii: sm 8 · md 12 · lg 16 · xl 20 · 2xl 28 · full 9999.

Elevation (soft, navy-tinted, layered, never 1px outlines): `--shadow-xs/sm/md/lg/xl` plus `--shadow-phone` for the device frames. Shadows carry a navy ink tint, `rgba(10, 23, 48, …)`, rather than neutral black.

Motion tokens: `--ease-out` (cubic-bezier(0.23, 1, 0.32, 1)), `--ease-soft` (cubic-bezier(0.4, 0, 0.2, 1)), durations `--dur-press` 0.14s / `--dur-fast` 0.18s / `--dur` 0.28s / `--dur-slow` 0.5s / `--dur-reveal` 0.55s. All motion honors `prefers-reduced-motion`. The rules governing how these get used are in §11.5.

Layout: `--max-width` 1200px. `--scroll-y` is written on the documentElement by `src/hooks/useScrollFx.js` for scroll-driven reads.

Component patterns:
- Cards: 16px (`--radius-lg`) radius, soft layered shadow, never a 1px outline
- Row dividers inside cards: 0.5px hairline #EAF3F9
- Icon containers: rounded squares, pale blue tint fill (`--tint-mint` #DCF2FB), primary-blue icon
- Overline labels: 11–13px, weight 700, 0.06–0.08em letter-spacing, uppercase, primary blue (or `--color-sage-light` when they sit on navy)
- Buttons: pill radius (`--radius-full`), weight 600; primary blue filled, secondary tonal, outline blue, dark (white on navy). Marigold is never a button

## 7. Typography rule

The shipped site uses **two families**, both self-hosted from our own origin. There is no Google Fonts `<link>` in `index.html` any more (it was render-blocking for 1.3s) and the faces are deliberately not preloaded (preloading them put 93KB in front of the LCP image and pushed live mobile LCP from 2.6–2.9s to 3.1–4.2s). The `@font-face` block lives in `src/fonts.css`, which is **generated** by `scripts/vendorFonts.mjs` and imported first in `src/main.jsx` so the faces are declared before any rule references them. Do not hand-edit `src/fonts.css`; regenerate it.

- **Plus Jakarta Sans** (weights 400, 500, 600, 700, 800) carries everything: body, UI and every heading. It is the exact family the Takkada Flutter app uses via `google_fonts` (see `takkada/lib/theme/design_tokens.dart`). Exposed as `--font-sans`, and `--font-serif` is an alias that resolves to the same stack.
- **IBM Plex Mono** (weights 400, 500, 600) is the one utility face, exposed as `--font-mono`. It is used only for the invoice slip, the mono time labels and the stop labels. If it stops resolving, those three silently reflow into a system monospace, which is why each cut is budgeted in `scripts/checkImageBudgets.mjs`.
- **Headings** get their weight from the `:root`-prefixed "Display headings" block near the top of `src/styles.css` (hero/display `--weight-display-hero` 800, section/card headings `--weight-display` 700, soft quote/date 600), rather than from a display face. When you add a net-new heading class, add it to that block so it reads as a title rather than body weight.

**Fraunces is retired** (2026-09-18 revamp). `src/premium.css` no longer re-points `--font-serif`, and `src/__tests__/brand-guard.test.js` walks every `.css`, `.js` and `.jsx` file under `src/` and fails if the word "Fraunces" appears anywhere, comments included. Do not reintroduce it.

Do not introduce any other font family. No Inter, no DM Serif Display, no Hedvig Letters, no Bdo Grotesk. `public/assets/fonts/` holds only the two vendored families' `.woff2` subsets; the old unreferenced Inter `.ttf` is gone.

Before writing any component, confirm the font stack by reading the top of `src/styles.css` (the `--font-sans` / `--font-serif` / `--font-mono` tokens and the Display-headings block) and `src/fonts.css`, then match it exactly. `src/__tests__/fonts.test.js` guards the loading strategy.

Numbers use tabular lining figures. Add a utility class `.tabular-nums { font-feature-settings: "tnum" 1, "lnum" 1; }` if one doesn't exist, and apply it to every ₹ amount, percentage, and date on the site.

## 8. Tech stack (this project)

- Vite 7 + React 19 (already installed. Don't replace)
- TypeScript (check if installed, add if missing. Don't migrate existing `.jsx` to `.tsx`)
- SSG via `vite-react-ssg` (added in Session 1)
- Head management via `vite-react-ssg`'s built-in `Head` component (which wraps `react-helmet-async` internally). Do not add `@unhead/react` or any other head library; `vite-react-ssg` already provides one and a second system would be dead weight.
- Existing styling approach is preserved; do not introduce Tailwind or styled-components unless the repo already uses them
- **Deployment: Cloudflare on merge to `main`.** Cloudflare builds and publishes `dist/` automatically when a PR merges to `main`; new URLs are live within a few minutes. `main` is PR-protected, so direct pushes are rejected (GH013) and a PR is mandatory. The repo's `.github/workflows/deploy.yml` ("Deploy to GitHub Pages") is intentionally disabled and is **not** the deploy path. The apex domain `takkada.com` is served via the `CNAME` file at the repo root (mirrored into `public/CNAME`). There is no `www` CNAME; all canonicals and schema URLs use the apex `https://takkada.com`. The legacy `vercel.json` has been removed and is not part of the deploy path.

Current entry points and commands:
- Dev: `npm run dev` (Vite dev server on port 5173, host enabled)
- Build: `npm run build`
- Preview built site: `npm run preview`
- Test: `npm test` (Vitest single run, jsdom), `npm run test:watch` for watch mode
- Single test: `npx vitest run src/lib/demoBooking.test.js` or `npx vitest -t "<test name>"`
- Setup file for tests: `src/test/setup.js`
- App entry: `src/main.jsx` mounts `src/App.jsx` into `index.html`
- Content source of truth for the landing page: `src/data/siteContent.js` (pricing, proof strip, differentiators, trust, FAQ). The 2026-09-18 revamp put the homepage's two signature pieces in their own files: the hero's hotspots and job buttons in `src/data/heroHotspots.js`, and the "Follow one invoice" story in `src/data/journey.js` (rendered by `src/components/FollowOneInvoice.jsx`, `InvoiceSlip.jsx`, `PaperSheet.jsx` with `src/hooks/useActiveStation.js`). The features hub groups its sections by the same seven stops through the `stop` field in `src/data/featureGroups.js`, and feature pages carry `src/components/JourneyStrip.jsx`
- App screenshots: `src/data/screens.js` is the single registry of screen images used by the hero, the journey, the hub and feature pages. The files are exported by `node scripts/exportScreens.mjs` from the gitignored `mockups/` folder, `scripts/screens.manifest.json` records the check made against each source, and `content/image-provenance.json` (demo company 143) carries the provenance review that `scripts/checkScreenshotProvenance.mjs` enforces
- Demo booking integration: `src/lib/demoBooking.js` + `src/config/demoBooking.js` (Supabase Edge Function; anon key and URL resolved from runtime globals, then `VITE_SUPABASE_*` env, then a production fallback)
- Client-side company pages: `about-us`, `contact-us`, `privacy-policy`, `terms-and-conditions`, `refund-policy` are routed by path inspection in `App.jsx` (`VALID_PAGES` array + `popstate` handling). When adding pages under SSG, migrate routes out of this manual switch.

## 9. SEO/AEO requirements on every page

- Full HTML must be in the static output (verifiable via `curl`. Every page must pass the raw-HTML test)
- Unique `<title>` per page, under 60 chars
- Unique meta description per page, under 160 chars
- Canonical `<link>` tag pointing to `https://takkada.com/<path>` (apex, matching the `CNAME`; no `www` subdomain)
- Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`)
- Twitter card tags
- Organization JSON-LD schema on layout (site-wide)
- Page-specific JSON-LD where applicable (SoftwareApplication, FAQPage, BreadcrumbList, Product)
- All schema uses INR for pricing
- `robots.txt` explicitly allows Googlebot, Bingbot, GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot, Google-Extended, Applebot-Extended

## 10. What to never put in outbound content

- Internal tech stack names (don't mention Vite, Supabase, Flutter, any internal tool)
- Internal failures, bug counts, root-cause analyses
- Specific reseller names unless publicly announced
- Internal attempt / rejection / conversion counters
- Specific roadmap dates
- Team comp, valuation, runway, cash position
- Vanity stats we don't have ("thousands of businesses", "99.9% accuracy", "trusted across India" when we're still provincial)

## 11. CRAFT BAR. Read this before writing any component

The Takkada site is not a marketing brochure. It's the first place a distributor, a Tally partner, or an investor forms an opinion about the quality of the product behind it. If the site feels slow, cluttered, or generic, they assume the product is too. The website is the product's first demo.

The craft bar is borrowed, with modification, from Stripe's website redesign principles. Stripe's principles come from a company with global scale; ours have to work at an early-stage startup that is honest about its real numbers (see §5). Translate the principles, don't imitate the execution.

Eleven craft commandments. Every component Claude Code writes must satisfy these, or the work is incomplete:

1. **One coherent story, not a product snapshot list.** The site tells one story: "Tally On Mobile." Every page reinforces this. The chasing/collecting taglines ("Get paid without chasing", "Stop chasing. Start collecting.", "Get Paid On Time. Automatically.") were retired on 2026-10-26 (operator direction) and must not return. If a section feels like a feature dump, it's wrong. Rewrite to show the specific behavior that changes for the distributor. The reader should never feel like they're reading a product catalogue.

2. **Progressive disclosure over long scrolls.** Modular sections (think "bento box") with depth available to those who want it. A section summarizes in two lines and offers "see how this works" for the curious. Users in "lean-back" discovery mode must not be punished with a 4000-word landing page. If a section exceeds 300 words of body copy, it splits into a summary and an expandable or linked detail view.

3. **Every claim must be a specific behavior, not a superlative.** "Fast", "seamless", "enterprise-grade", "world-class" are banned. Replace with: "invoice reaches the customer in under 10 seconds of save", "₹1,00,000 across three invoices auto-splits", "works in 2G-zone villages where Tally can't load." Specificity is the signature of someone who has actually seen the problem.

4. **Honest scale signals only.** Stripe uses a GDP counter because they process the world's GDP. The one public scale figure is **100+ businesses** (platform-wide, founder-confirmed 2026-07-06). The monthly rupee volume was retired on 2026-09-18 and must not return (see §5). Beyond that figure, our equivalent is naming the depth of understanding: one real scenario from a Dibrugarh wholesaler, one from a Guwahati FMCG distributor, one from a Barpeta family operation. Depth of domain knowledge is our trust signal. We do not say "thousands", "millions", or "trusted by India's biggest." We say true things that prove we've been in the room.

5. **Motion serves meaning or it doesn't exist.** No decorative animations. If a button, card, or transition moves, the motion must reflect what the product actually does. A reconciliation card matching and snapping into place, an invoice PDF sliding toward a WhatsApp bubble. Motion that doesn't teach is deleted. Default state: no motion. Opt-in per-component with a reason documented in the component file header.

   Motion contract (2026-09-18 revamp; the file-level statements of it are the headers of `src/home.css` and `src/journey.css`):
   - Animate only `transform`, `opacity` and `filter`. Never write `transition: all` in new code; name the properties. The four legacy `transition: all` rules left in `src/styles.css` are debt to pay down, and they license nothing
   - Easing is `var(--ease-out)` (cubic-bezier(0.23, 1, 0.32, 1)) unless a rule has a stated reason to differ
   - UI transitions run at 320ms or under, and an exit is faster than the matching enter
   - Press feedback is `scale(0.97)`
   - Nothing enters from `scale(0)`. Start at 0.96 or above and carry the rest on opacity
   - Anything that can reverse mid-flight is a **transition**, so a second tap retargets instead of queueing. That covers the stamps and the phone's screen swaps. The one permitted `@keyframes` on the new surfaces is the ambient hint-dot ping, which never reverses
   - Hover effects sit behind `@media (hover: hover) and (pointer: fine)` so a touch device does not get stuck in a hover state
   - Under `prefers-reduced-motion` the opacity fades stay and the transforms and blurs drop
   - Modals stay centred rather than origin-aware. The playable phone is the exception: its screen opens from the tile the visitor tapped, because that is the thing being taught

6. **Walk the store before committing.** Before any session ends, Claude Code navigates the rendered site end-to-end in `npm run preview` and reports: (a) is there a dead end anywhere. A CTA that leads nowhere, a broken internal link, a page with no clear next step? (b) does the tone shift anywhere. Does one page feel more corporate than its neighbour? (c) does a distributor reading this get confused at any point? Fix these before committing.

7. **The gravitational pull to mediocrity is real.** "Good enough" output is not acceptable. If a headline reads as something an AI wrote, rewrite it. If a section is technically correct but boring, rewrite it. If a card is functional but ugly, restyle it. Claude Code must flag its own mediocre output rather than shipping it. Mediocre means: a competitor could have the same sentence on their site, word for word, and it would fit.

8. **AI-assisted, human-judged.** Claude Code writes drafts. Every draft needs one pass of craft review before commit. The review question is: "would a top-5% Indian distributor website have this exact sentence / component?" If no, iterate. If unsure, flag for human review before commit. AI speed does not excuse mediocre taste.

9. **Tabular numbers, always.** Every rupee amount, percentage, time span, and date uses tabular lining figures (see Section 7). Numbers aligning cleanly across rows is the smallest craft signal that compounds across the entire site.

10. **Compose from a small, consistent component vocabulary.** Don't invent new patterns per section. Card, icon-container, overline, button (3 variants), section heading, hero, CTA band, FAQ accordion, breadcrumb. If a new pattern is needed, document why in the component file. Visual consistency across pages is how a small team fakes design-team scale.

11. **The hero of every page is the distributor, not Takkada.** Copy frames the distributor's world first ("you reach for your phone at 9 PM to check which retailer paid"), then shows what Takkada does for them. Takkada is a supporting character. If a section leads with "Takkada does X", rewrite to lead with "You need X, and here's what happens when you have it."

## 12. Session-end checklist (enforced, every session)

Before committing, Claude Code runs:

- [ ] `npm run build`. Passes without errors
- [ ] `npm run preview` and mentally walk every page changed in this session
- [ ] Curl-equivalent check: `cat dist/<page>/index.html` shows real content, not empty root div
- [ ] Every new page has unique title and description under the character limits
- [ ] Every new page has canonical, OG tags, and relevant schema
- [ ] No banned words from Section 5 appear in new copy (grep the changed files for: seamless, world-class, enterprise-grade, revolutionary, unleash, game-changer)
- [ ] Tabular-nums class applied to every rupee amount and percentage in changed files
- [ ] One "craft review" pass: read new copy aloud. If a sentence sounds like stock SaaS marketing, rewrite.

If any check fails, fix before commit. Do not commit with outstanding craft issues and a "TODO fix later" note.

## 13. Company details (for schema and footer)

Legal entity: Pay Saathi Innovation LLP
Founded: December 2025
Registered in Guwahati, Assam
Contact: ronak@paysaathi.com, +91 70191 52071
Scheduling link: https://calendar.notion.so/meet/ronakmalu/takkada
Domains: takkada.com (primary), takkada.in, paysaathi.com
