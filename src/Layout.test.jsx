import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';

// Passthrough Head so global + page JSON-LD render inline into the container.
vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

// The header branches on demoEntryLive, and the branch it does not take today
// is the one that ships two WhatsApp pills if it is written carelessly. Mocking
// the module exercises both branches at whatever value the flag actually
// carries, so neither assertion is vacuous and neither waits for a flip day to
// start running.
const siteContentMock = vi.hoisted(() => ({ demoEntryLive: true }));

vi.mock('./data/siteContent', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    get demoEntryLive() {
      return siteContentMock.demoEntryLive;
    },
  };
});

import Layout from './Layout';
import Home from './routes/Home';
import { appLinks, contactInfo, navLinks } from './data/siteContent';
import { FEATURE_CATEGORIES } from './components/FeaturesCatalog';

beforeEach(() => {
  siteContentMock.demoEntryLive = true;
});

afterEach(cleanup);

function renderWith(child) {
  const { container } = render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={child} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
  return [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
    JSON.parse(s.textContent)
  );
}

const countType = (schemas, type) => schemas.filter((s) => s['@type'] === type).length;

describe('Layout global entity', () => {
  it('emits exactly one Organization and one WebSite node on a minimal route', () => {
    const schemas = renderWith(<div>minimal</div>);
    expect(countType(schemas, 'Organization')).toBe(1);
    expect(countType(schemas, 'WebSite')).toBe(1);
  });

  it('cross-links the WebSite publisher to the Organization @id', () => {
    const schemas = renderWith(<div>minimal</div>);
    const org = schemas.find((s) => s['@type'] === 'Organization');
    const site = schemas.find((s) => s['@type'] === 'WebSite');
    expect(site.publisher).toEqual({ '@id': org['@id'] });
  });

  it('does not duplicate Organization when the page also sets schema', () => {
    const schemas = renderWith(<Home />);
    // Home contributes SoftwareApplication + FAQPage; the Organization stays
    // single (global only) and WebSite stays single.
    expect(countType(schemas, 'Organization')).toBe(1);
    expect(countType(schemas, 'WebSite')).toBe(1);
    expect(countType(schemas, 'SoftwareApplication')).toBe(1);
    expect(countType(schemas, 'FAQPage')).toBe(1);
  });
});

describe('brand logo assets', () => {
  function renderLayout() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return container;
  }

  // The nav and footer logos render at ~107x38 and ~118x42 but were served the
  // 1172px, 133KB source PNG on every page, starving the hero image of the
  // throttled mobile pipe. They must stay on the 10KB WebP.
  it('serves the nav and footer logos as the small WebP, never the source PNG', () => {
    const logos = [...renderLayout().querySelectorAll('img[alt="Takkada"]')];
    expect(logos).toHaveLength(2);
    for (const img of logos) {
      expect(img.getAttribute('src')).toBe('/assets/screenshots/takkada-logo.webp');
    }
  });

  it('gives every logo an intrinsic width and height so its box is reserved', () => {
    const logos = [...renderLayout().querySelectorAll('img[alt="Takkada"]')];
    for (const img of logos) {
      expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(img.getAttribute('height'))).toBeGreaterThan(0);
    }
  });

  it('keeps the logo aspect ratio the source image actually has', () => {
    // 1172x417 source. A wrong ratio here would squash the wordmark.
    const sourceRatio = 1172 / 417;
    for (const img of [...renderLayout().querySelectorAll('img[alt="Takkada"]')]) {
      const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
      expect(Math.abs(ratio - sourceRatio)).toBeLessThan(0.1);
    }
  });
  // The footer said "Pay Saathi Innovations LLP" and "© 2025"; the data-safety
  // card two screens up said "Pay Saathi Innovation LLP" (2026-09-21 walk).
  it('prints the current year and the one legal name in the footer', () => {
    const footer = renderLayout().querySelector('.footer-bottom');
    expect(footer.textContent).toContain(`© ${new Date().getFullYear()} ${contactInfo.company}.`);
    expect(contactInfo.company).toBe('Pay Saathi Innovation LLP');
  });

  it('renders distinct App Store and Google Play badges with store links in footer-brand', () => {
    const brand = renderLayout().querySelector('.footer-brand');
    const storeLinks = [...brand.querySelectorAll('.footer-store-badges a')];
    expect(storeLinks).toHaveLength(2);
    expect(storeLinks.map((a) => a.getAttribute('href'))).toEqual([
      'https://apps.apple.com/in/app/takkada-gst-billing-invoice/id6755435132',
      'https://play.google.com/store/apps/details?id=com.paysaathi.takkadaapp',
    ]);
    const labels = storeLinks.map((a) => a.getAttribute('aria-label'));
    expect(labels).toEqual(['Available on the App Store', 'Get it on Google Play']);
    const svgs = storeLinks.map((a) => a.querySelector('svg')?.innerHTML);
    expect(svgs[0]).toBeTruthy();
    expect(svgs[1]).toBeTruthy();
    expect(svgs[0]).not.toBe(svgs[1]);
  });
});

// The nav "Features" slot used to scroll to the homepage #features section.
// Repointed to /features (the hub) so the 26 feature landing pages have a
// crawlable parent in the top menu instead of footer links alone. The homepage
// section still exists; it just no longer owns the menu slot.
describe('Features nav slot', () => {
  function renderLayout(at = '/') {
    const { container } = render(
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
            <Route path="blog" element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return container;
  }

  const featuresLinkIn = (container, selector) =>
    [...container.querySelectorAll(`${selector} a`)].find((a) => a.textContent === 'Features');

  it('renders Features as a link to /features in the desktop nav', () => {
    const link = featuresLinkIn(renderLayout(), '.nav-links');
    expect(link).toBeDefined();
    expect(link.getAttribute('href')).toBe('/features/');
  });

  it('renders the same link in the mobile menu', () => {
    const link = featuresLinkIn(renderLayout(), '.mobile-nav-links');
    expect(link).toBeDefined();
    expect(link.getAttribute('href')).toBe('/features/');
  });

  it('reaches the hub from a non-home route too, not just the homepage', () => {
    const link = featuresLinkIn(renderLayout('/blog'), '.nav-links');
    expect(link.getAttribute('href')).toBe('/features/');
  });

  it('leaves no navLinks entry pointing at a hash anchor named features', () => {
    const hashed = navLinks.filter((l) => l.href === '#features');
    expect(hashed).toEqual([]);
  });

  it('gives the footer Features column a way up to the hub', () => {
    const hrefs = [...renderLayout().querySelectorAll('.footer-col-links a')].map((a) =>
      a.getAttribute('href')
    );
    expect(hrefs).toContain('/features/');
  });
});

// The header used to answer "what does this thing do?" with a "Product" item
// that scrolled to a homepage section — so from any other page it was a link
// home wearing the wrong label. It now answers with the features themselves.
describe('Features disclosure in the desktop header', () => {
  function renderLayout(at = '/blog') {
    const { container } = render(
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
            <Route path="blog" element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return {
      container,
      panel: () => container.querySelector('.nav-features-panel'),
      toggle: () => container.querySelector('.nav-features-toggle'),
      panelLinks: () =>
        [...container.querySelectorAll('.nav-features-panel a')].map((a) => a.getAttribute('href')),
    };
  }

  // The navbar now uses the simplified 8-category structure from FeaturesCatalog
  // instead of the old 10-group journey-based menu.
  it('lists every feature from the 8 categories, plus a way to the hub', () => {
    const { panelLinks } = renderLayout();
    expect(panelLinks()).toEqual([
      ...FEATURE_CATEGORIES.flatMap((cat) => cat.links.map((link) => link.href)),
      '/features/',
    ]);
  });

  it('names every category above its links, and files every page once', () => {
    const { container } = renderLayout();
    expect([...container.querySelectorAll('.nav-features-group > h3')].map((h) => h.textContent)).toEqual(
      FEATURE_CATEGORIES.map((cat) => cat.title)
    );
    const linked = FEATURE_CATEGORIES.flatMap((cat) => cat.links.map((link) => link.href));
    expect(new Set(linked).size).toBe(linked.length);
  });

  // The comparison pages are not features, so they stay out of the navbar.
  // They are still on the hub, reached via "All features".
  it('leaves the comparison pages out of the menu but not out of the hub', () => {
    const { panelLinks } = renderLayout();
    expect(panelLinks()).not.toContain('/biz-analyst-alternative/');
    expect(panelLinks()).not.toContain('/livekeeping-alternative/');
    expect(panelLinks()).toContain('/features/');
  });

  // Reachable from any page without navigating away first — the whole point of
  // putting it in the header rather than only on the hub.
  it('carries the same links on a page that is not the homepage', () => {
    const totalCategoryLinks = FEATURE_CATEGORIES.reduce((n, cat) => n + cat.links.length, 0);
    expect(renderLayout('/blog').panelLinks().length).toBe(totalCategoryLinks + 1);
  });

  it('starts closed, inert, and out of the tab order', () => {
    const { panel, toggle } = renderLayout();
    expect(panel().hasAttribute('inert')).toBe(true);
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(toggle().getAttribute('aria-controls')).toBe(panel().id);
  });

  it('opens on the chevron and tracks state on aria-expanded', () => {
    const { panel, toggle } = renderLayout();
    fireEvent.click(toggle());
    expect(panel().hasAttribute('inert')).toBe(false);
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
  });

  it('closes on Escape and hands focus back to the chevron', () => {
    const { panel, toggle } = renderLayout();
    fireEvent.click(toggle());
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(panel().hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(toggle());
  });

  it('closes on a pointerdown outside itself', () => {
    const { panel, toggle } = renderLayout();
    fireEvent.click(toggle());
    fireEvent.pointerDown(document.body);
    expect(panel().hasAttribute('inert')).toBe(true);
  });

  it('keeps Features a link to the hub, so touch and crawlers can still reach it', () => {
    const { container } = renderLayout();
    const link = container.querySelector('.nav-features-link');
    expect(link.getAttribute('href')).toBe('/features/');
    expect(link.textContent).toBe('Features');
  });

  // The panel's links must never satisfy the hub's coverage guard: it counts
  // anchors carrying features-hub-card in raw HTML, and these are in raw HTML
  // on every page of the site.
  it('gives no panel link the hub card class', () => {
    const { container } = renderLayout();
    expect(container.querySelectorAll('.nav-features-panel a.features-hub-card')).toHaveLength(0);
  });
});

describe('header top level', () => {
  function renderLayout() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return container;
  }

  it('no longer offers Product as a top-level item', () => {
    expect(navLinks.filter((l) => l.href === '#product')).toEqual([]);
    expect(navLinks.map((l) => l.label)).not.toContain('Product');
  });

  it('points top-level homepage anchors only to Testimonials (#customer-stories) and Pricing (#pricing)', () => {
    expect(navLinks.filter((l) => l.href.startsWith('#')).map((l) => l.href)).toEqual([
      '#customer-stories',
      '#pricing',
    ]);
    const layout = renderLayout();
    expect(layout.querySelector('.nav-links a[href="/#customer-stories"]')).toBeTruthy();
    expect(layout.querySelector('.mobile-nav-links a[href="/#customer-stories"]')).toBeTruthy();
  });

  // A Windows installer wearing pill chrome read as a peer of "Book a call" to
  // someone who had never heard of Takkada. It is back in the bar, but as a
  // nav-family mark: two pills, and a third thing that is not one.
  it('keeps the button row at two pills however many actions the bar carries', () => {
    const actions = renderLayout().querySelector('.nav-actions');
    expect(actions.querySelectorAll('.cta-btn')).toHaveLength(2);
  });

  it('keeps the connector reachable from the mobile menu', () => {
    const mobile = renderLayout().querySelector('.mobile-nav-links');
    expect(mobile.querySelectorAll('a[download]').length).toBeGreaterThan(0);
  });

  // The data side of this is pinned in feature-pages.test.js; what is checked
  // here is that SiteFooter's plain-anchor branch passes the flag through at
  // all, and that it does not hand one to the mailto and social links that
  // share the branch.
  it('renders the footer connector as a download and nothing else in the footer', () => {
    const footer = renderLayout().querySelector('.footer');
    const downloads = [...footer.querySelectorAll('a[download]')];
    expect(downloads).toHaveLength(1);
    expect(downloads[0].getAttribute('href')).toMatch(/\.exe$/);
  });
});

// The connector was pulled out of the desktop header once already, and the
// reason it had to go was the pill chrome, not the link. These assertions are
// what stops a later edit from putting the chrome back.
describe('Tally Connector mark in the header', () => {
  function renderLayout() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return {
      container,
      mark: () => container.querySelector('.nav-actions .nav-connector-link'),
    };
  }

  it('puts the installer one click from every page, on the real S3 href', () => {
    const link = renderLayout().mark();
    expect(link).not.toBeNull();
    expect(link.getAttribute('href')).toBe(appLinks.tallyConnector);
    expect(link.hasAttribute('download')).toBe(true);
  });

  // A muted 13px mark cannot say "Windows installer" in its visible label
  // without becoming the loudest thing in the bar, so the honesty about what
  // the click actually starts lives where a screen reader will read it.
  it('names the connector and the platform in its accessible name', () => {
    const name = renderLayout().mark().getAttribute('aria-label');
    expect(name).toMatch(/tally connector/i);
    expect(name).toMatch(/windows/i);
    // WCAG 2.5.3: the accessible name has to contain the visible one, or voice
    // control cannot address the link by what is written on it.
    expect(name.toLowerCase()).toContain('tally connector');
  });

  it('carries no button class, so it cannot drift back into a third pill', () => {
    const link = renderLayout().mark();
    expect(link.className).toContain('nav-connector-link');
    expect(link.className).not.toMatch(/cta-btn/);
  });

  it('leaves the mobile menu on its own full-size treatment', () => {
    const { container } = renderLayout();
    const mobile = container.querySelector('.mobile-overlay .mobile-connector-link');
    expect(mobile).not.toBeNull();
    expect(mobile.getAttribute('href')).toBe(appLinks.tallyConnector);
  });
});

// The header is the only surface that reaches all 26 feature pages, the hub,
// the pricing section and ~170 blog posts. Until now the live demo was on two
// routes, so a curious reader anywhere else could only reach a conversation.
describe('header actions', () => {
  function renderLayout() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    const header = container.querySelector('.site-nav');
    return {
      container,
      header,
      actions: () => header.querySelector('.nav-actions'),
      // Counted by href, not by label. DemoTryCTA's flag-off fallback is a
      // WhatsApp button with the same visible text as the header's own, so a
      // label-based count would read two pills as one.
      whatsappHrefs: (root) =>
        [...root.querySelectorAll('a')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((h) => h.includes('wa.me')),
      byName: (root, name) =>
        [...root.querySelectorAll('button, a')].filter((el) => name.test(el.textContent)),
    };
  }

  it('puts the live demo in the button row', () => {
    const { actions, byName } = renderLayout();
    expect(byName(actions(), /try demo/i)).toHaveLength(1);
    expect(byName(actions(), /chat on whatsapp/i)).toHaveLength(1);
  });

  // The sharp edge of the whole change. DemoTryCTA falls back to a WhatsApp
  // button when the flag is off, so a header that delegated to that fallback
  // instead of branching itself would ship two identical green pills on every
  // page of the site the moment anyone flipped demoEntryLive back.
  it('renders exactly one WhatsApp link at either value of the flag', () => {
    for (const live of [true, false]) {
      siteContentMock.demoEntryLive = live;
      const { header, whatsappHrefs } = renderLayout();
      expect(whatsappHrefs(header), `demoEntryLive=${live}`).toHaveLength(1);
      cleanup();
    }
  });

  it('gives the calendar its header slot up to the demo', () => {
    const { actions, byName } = renderLayout();
    expect(byName(actions(), /book a call/i)).toHaveLength(0);
  });

  it('falls all the way back to the calendar when the flag is off', () => {
    siteContentMock.demoEntryLive = false;
    const { actions, byName } = renderLayout();
    expect(byName(actions(), /book a call/i)).toHaveLength(1);
    expect(byName(actions(), /try demo/i)).toHaveLength(0);
  });

  // A real button, not an anchor. An href into the app would let a middle-click
  // or a copied link reach the demo with no number captured, which is the one
  // thing this funnel exists to do.
  it('opens the capture modal on the demo destination instead of navigating', () => {
    const { container, actions, byName } = renderLayout();
    const cta = byName(actions(), /try demo/i)[0];
    expect(cta.tagName).toBe('BUTTON');

    fireEvent.click(cta);

    expect(container.textContent).toMatch(/open the live demo/i);
    expect(container.textContent).toMatch(/send code/i);
  });

  // Matched on the parsed hostname, not on the href as a substring. A substring
  // test answers "does this string appear anywhere in the URL", which is true of
  // `https://evil.test/?next=app.takkada.com` and false of nothing that matters
  // here. The host is the thing that decides where a click actually lands.
  it('points no header link at the app, at either value of the flag', () => {
    const appHost = (href) => {
      try {
        return new URL(href, 'https://takkada.com').hostname;
      } catch {
        return '';
      }
    };
    for (const live of [true, false]) {
      siteContentMock.demoEntryLive = live;
      const { header } = renderLayout();
      const appHrefs = [...header.querySelectorAll('a')]
        .map((a) => a.getAttribute('href') ?? '')
        .filter((h) => appHost(h) === 'app.takkada.com');
      expect(appHrefs, `demoEntryLive=${live}`).toEqual([]);
      cleanup();
    }
  });

  it('leaves the calendar in the mobile menu, where there is room for both', () => {
    const { container, byName } = renderLayout();
    const menu = container.querySelector('.mobile-overlay');
    expect(byName(menu, /book a call/i)).toHaveLength(1);
  });
});

// The phone is where the OTP handoff actually lands, so the menu carrying the
// demo matters more than the header does. It is also the surface where the
// two-WhatsApp-pills failure would be least visible in review: the menu is a
// vertical stack, so two green pills read as a list rather than as a mistake.
describe('mobile menu actions', () => {
  function openMenu() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    fireEvent.click(container.querySelector('.mobile-menu-btn'));
    const menu = container.querySelector('.mobile-overlay');
    return {
      container,
      menu,
      actions: () => [...menu.querySelectorAll('.cta-btn')],
      whatsappHrefs: () =>
        [...menu.querySelectorAll('a')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((h) => h.includes('wa.me')),
    };
  }

  it('offers the demo, the conversation and the calendar, in that order', () => {
    const labels = openMenu().actions().map((el) => el.textContent.trim());
    expect(labels).toEqual(['Try demo', 'Chat on WhatsApp', 'Book a call']);
  });

  // Ronak, 2026-09-20 22:18, circling both white pills: "same thing". They
  // were two full-width white pills both ending in "demo". Now the live demo
  // keeps the white pill, the conversation keeps the filled one, and the call
  // is a blue outline, each with its own icon and no shared word.
  it('gives the three actions three different chromes and an icon each', () => {
    const { actions } = openMenu();
    const variants = actions().map((el) => el.className.match(/cta-btn--(primary|secondary|outline|dark)\b/)?.[1]);
    expect(variants).toEqual(['secondary', 'primary', 'outline']);
    for (const el of actions()) {
      expect(el.querySelector('svg'), `${el.textContent.trim()} has no icon`).toBeTruthy();
    }
    expect(actions().map((el) => el.textContent.trim()).filter((t) => /demo/i.test(t))).toEqual([
      'Try demo',
    ]);
  });

  it('renders exactly one WhatsApp link at either value of the flag', () => {
    for (const live of [true, false]) {
      siteContentMock.demoEntryLive = live;
      expect(openMenu().whatsappHrefs(), `demoEntryLive=${live}`).toHaveLength(1);
      cleanup();
    }
  });

  it('falls back to the menu as it stands today when the flag is off', () => {
    siteContentMock.demoEntryLive = false;
    const labels = openMenu().actions().map((el) => el.textContent.trim());
    expect(labels).toEqual(['Chat on WhatsApp', 'Book a call']);
  });

  // A stack of full-width pills with one half-width one in it reads as broken.
  // Asserted at both flag values because the fallback is a different component
  // and has to be handed the prop separately.
  it('keeps every action full width at either value of the flag', () => {
    for (const live of [true, false]) {
      siteContentMock.demoEntryLive = live;
      const { actions } = openMenu();
      expect(actions().length, `demoEntryLive=${live}`).toBeGreaterThan(0);
      for (const el of actions()) {
        expect(el.className, `${el.textContent} at demoEntryLive=${live}`).toContain('cta-btn--full');
      }
      cleanup();
    }
  });

  // Two green pills in a vertical stack read as a pair with no order to them,
  // which is the same confusion D1 took out of the header, arriving through a
  // different door. The demo wears the header's treatment here too.
  it('gives the stack one primary, so the eye has somewhere to land', () => {
    const primaries = openMenu()
      .actions()
      .filter((el) => el.className.includes('cta-btn--primary'));
    expect(primaries.map((el) => el.textContent.trim())).toEqual(['Chat on WhatsApp']);
  });

  it('closes the overlay before opening the modal, not behind it', () => {
    const { container, menu, actions } = openMenu();
    expect(menu.className).toContain('open');

    fireEvent.click(actions()[0]);

    expect(menu.className).not.toContain('open');
    expect(menu.hasAttribute('inert')).toBe(true);
    expect(container.textContent).toMatch(/open the live demo/i);
  });

  it('leaves the hamburger holding focus after the menu closes', () => {
    const { container, actions } = openMenu();
    fireEvent.click(actions()[0]);
    expect(document.activeElement).toBe(container.querySelector('.mobile-menu-btn'));
  });
});

// The open menu read as a rendering bug on a phone: page text showed straight
// through it. The paint half of that fix is CSS (the surface no longer fades),
// which jsdom cannot see, so what is asserted here is the contract the CSS and
// the assistive-technology tree both hang off: the open/inert/dialog state, and
// the navigation paths that must put the menu back.
describe('mobile menu overlay', () => {
  function renderLayout() {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
            <Route path="partners" element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    return {
      container,
      overlay: () => container.querySelector('.mobile-overlay'),
      toggle: () => container.querySelector('.mobile-menu-btn'),
    };
  }

  it('starts closed, inert, and out of the accessibility tree', () => {
    const { overlay, toggle } = renderLayout();
    expect(overlay().className).not.toContain('open');
    // The overlay is fixed at inset 0 on every viewport and is never
    // unmounted, so a closed menu that is merely transparent leaves its links
    // tabbable on desktop, where the menu cannot even be opened.
    expect(overlay().hasAttribute('inert')).toBe(true);
    expect(overlay().getAttribute('role')).toBeNull();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(toggle().getAttribute('aria-controls')).toBe(overlay().id);
  });

  it('opens as a labelled modal dialog with focus inside it', () => {
    const { overlay, toggle } = renderLayout();
    fireEvent.click(toggle());

    expect(overlay().className).toContain('open');
    expect(overlay().hasAttribute('inert')).toBe(false);
    expect(overlay().getAttribute('role')).toBe('dialog');
    expect(overlay().getAttribute('aria-modal')).toBe('true');
    expect(overlay().getAttribute('aria-label')).toBeTruthy();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(overlay().contains(document.activeElement)).toBe(true);
  });

  it('closes on Escape and hands focus back to the toggle', () => {
    const { overlay, toggle } = renderLayout();
    fireEvent.click(toggle());
    fireEvent.keyDown(window, { key: 'Escape' });

    expect(overlay().className).not.toContain('open');
    expect(overlay().hasAttribute('inert')).toBe(true);
    expect(document.activeElement).toBe(toggle());
  });

  it('locks body scroll only while the menu is open', () => {
    const { toggle } = renderLayout();
    expect(document.body.classList.contains('lock-scroll')).toBe(false);
    fireEvent.click(toggle());
    expect(document.body.classList.contains('lock-scroll')).toBe(true);
    fireEvent.click(toggle());
    expect(document.body.classList.contains('lock-scroll')).toBe(false);
  });

  // Back and forward are not link clicks, so the per-link closers never ran for
  // them: the overlay stayed open over the new page with the body still
  // scroll-locked, and nothing on screen said why.
  it('closes on a route change that did not come from one of its links', () => {
    let go;
    function Probe() {
      go = useNavigate();
      return null;
    }
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <Probe />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
            <Route path="partners" element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    const overlay = () => container.querySelector('.mobile-overlay');
    fireEvent.click(container.querySelector('.mobile-menu-btn'));
    expect(overlay().className).toContain('open');

    act(() => go('/partners'));

    expect(overlay().className).not.toContain('open');
    expect(document.body.classList.contains('lock-scroll')).toBe(false);
  });
});

// The bar is fixed and transparent until the page scrolls, and .blog-index-hero
// and .blog-post-header are both navy — but Layout never lets the transparent
// state happen there: forceLightNav puts the `scrolled` class on the bar for
// every /blog route at scroll 0. That is what protects the blog, not the
// nav-on-navy :has() list in styles.css, and it is worth pinning: drop
// forceLightNav and the header becomes dark ink on dark navy on 170 posts.
describe('the nav over the navy blog heroes', () => {
  const renderAt = (at) =>
    render(
      <MemoryRouter initialEntries={[at]}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div />} />
            <Route path="blog" element={<div />} />
            <Route path="blog/:slug" element={<div />} />
          </Route>
        </Routes>
      </MemoryRouter>
    ).container;

  const navAt = (at) => renderAt(at).querySelector('.site-nav');

  it('starts a blog index and a blog post in the opaque light state, unscrolled', () => {
    expect(window.scrollY).toBe(0);
    for (const route of ['/blog', '/blog/tally-on-mobile']) {
      expect(
        navAt(route).classList.contains('scrolled'),
        `${route} renders the bar transparent over its navy hero`
      ).toBe(true);
    }
  });

  // The other half of the pin: the class is not simply always on, or the
  // assertion above would hold however the nav behaved.
  it('leaves the homepage bar transparent at the top, as the hero expects', () => {
    expect(navAt('/').classList.contains('scrolled')).toBe(false);
  });
});

// A hash jump moves the whole page, which is the largest motion the site makes.
describe('hash scrolling answers the motion preference', () => {
  const scrollIntoView = vi.fn();
  const realScrollIntoView = Element.prototype.scrollIntoView;
  const realMatchMedia = window.matchMedia;

  beforeEach(() => {
    scrollIntoView.mockClear();
    Element.prototype.scrollIntoView = scrollIntoView;
  });
  afterEach(() => {
    Element.prototype.scrollIntoView = realScrollIntoView;
    window.matchMedia = realMatchMedia;
  });

  const renderAtHash = () =>
    render(
      <MemoryRouter initialEntries={['/#pricing']}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<div id="pricing">prices</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

  it('glides to the anchor by default', () => {
    renderAtHash();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });

  it('cuts straight there when the visitor asked for less motion', () => {
    window.matchMedia = vi.fn((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
    }));
    renderAtHash();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
  });

  // SSG renders with no window and jsdom can be handed no matchMedia at all;
  // neither may throw on the way to the anchor.
  it('still scrolls when matchMedia is missing entirely', () => {
    delete window.matchMedia;
    renderAtHash();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
  });
});
