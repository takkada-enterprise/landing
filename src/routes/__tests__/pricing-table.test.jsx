import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

import Home from '../Home';
import {
  pricing,
  planPricing,
  planPriceRange,
  formatInr,
} from '../../data/siteContent';
import { PhoneModalProvider } from '../../context/PhoneModalContext';

afterEach(cleanup);

function renderHome() {
  const { container } = render(
    <MemoryRouter>
      <PhoneModalProvider>
        <Home />
      </PhoneModalProvider>
    </MemoryRouter>
  );
  return container;
}

const ROWS = pricing.matrix.flatMap((g) => g.rows);

describe('pricing comparison table', () => {
  it('renders one cell per plan per capability row', () => {
    const container = renderHome();
    expect(container.querySelectorAll('.rate-cell')).toHaveLength(
      ROWS.length * pricing.plans.length
    );
  });

  it('tags every column cell with its plan index', () => {
    const container = renderHome();
    for (let i = 0; i < pricing.plans.length; i += 1) {
      const cells = container.querySelectorAll(`.rate-cell.rate-col--${i}`);
      expect(cells, `no cells tagged for plan index ${i}`).toHaveLength(ROWS.length);
    }
    expect(container.querySelectorAll('[class*="pricing-col--"]')).toHaveLength(0);
  });

  it('fills ticks rightward from each row\'s first plan, so the ladder is cumulative', () => {
    const container = renderHome();
    for (let i = 0; i < pricing.plans.length; i += 1) {
      const expected = ROWS.filter((r) => r.from <= i).length;
      const ticks = container.querySelectorAll(`.rate-cell.rate-col--${i} .rate-tick`);
      expect(ticks, `wrong tick count for ${pricing.plans[i].plan}`).toHaveLength(expected);
    }
  });

  it('gives the top plan every capability and the entry plan strictly fewer', () => {
    const container = renderHome();
    const top = pricing.plans.length - 1;
    expect(container.querySelectorAll(`.rate-cell.rate-col--${top} .rate-tick`)).toHaveLength(
      ROWS.length
    );
    expect(
      container.querySelectorAll('.rate-cell.rate-col--0 .rate-tick').length
    ).toBeLessThan(ROWS.length);
  });

  it('opens on the 1-year Customer Price List rates (₹3,500 and ₹6,480)', () => {
    const container = renderHome();
    const text = container.textContent;
    for (const plan of pricing.plans) {
      expect(text).toContain(planPricing(plan, '1y').price);
    }
    expect(text).toContain('₹3,500');
    expect(text).toContain('₹6,480');
  });

  it('renders the priced add-ons and ₹3,000 extra user strip', () => {
    const container = renderHome();
    const addons = container.querySelector('.rate-addons');
    expect(addons).toBeTruthy();
    expect(addons.textContent).toContain('Own WhatsApp number');
    expect(addons.textContent).toContain('₹2,500');
    expect(addons.textContent).toContain('Email dispatch');
    expect(addons.textContent).toContain('UPI payment collection');
    expect(addons.textContent).toContain('₹3,000');

    const extraUser = container.querySelector('.rate-extra-user');
    expect(extraUser).toBeTruthy();
    expect(extraUser.textContent).toContain('₹3,000');
    expect(extraUser.textContent).toContain('for each added user');
  });

  it('renders a banner below the table linking to Customised ERP', () => {
    const container = renderHome();
    const banner = container.querySelector('.rate-custom-erp-banner');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('For Customised ERP, follow the link');
    const link = banner.querySelector('a');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/customised-erp/');
  });

  it('no longer offers retired plans in the pricing ladder', () => {
    renderHome();
    const names = pricing.plans.map((p) => p.plan);
    expect(names).toEqual(['Growth', 'Pro']);
    for (const retired of ['Enterprise', 'Clarity', 'Momentum', 'Assurance', 'Copilot']) {
      expect(names).not.toContain(retired);
    }
    expect(document.body.textContent).not.toContain('2,900');
  });

  it('no longer sells an "Extra device" price anywhere on the page', () => {
    const container = renderHome();
    expect(container.textContent).not.toMatch(/extra device/i);
    expect(pricing.addons.map((a) => a.label)).not.toContain('Extra device');
  });

  it('derives the headline price range from the plan list, never a typed string', () => {
    const container = renderHome();
    const heading = container.querySelector('.rate-title');
    expect(heading).toBeTruthy();
    const min = Math.min(...pricing.plans.map((p) => p.annualPrice));
    const max = Math.max(...pricing.plans.map((p) => p.annualPrice));
    expect(planPriceRange()).toBe(`${formatInr(min)} to ${formatInr(max)}`);
    expect(heading.textContent).toContain(planPriceRange());
  });

  it('marks Pro as the highlighted column', () => {
    const container = renderHome();
    expect(pricing.plans).toHaveLength(2);
    expect(container.querySelectorAll('.rate-plan--hero')).toHaveLength(1);
    expect(container.querySelector('.rate-plan--hero').textContent).toContain('Pro');
    const pro = pricing.plans.find((p) => p.plan === 'Pro');
    expect(pro).toMatchObject({ annualPrice: 6480, badge: 'Most Popular' });
    expect(pro.highlighted).toBe(true);
    expect(container.querySelector('.rate-table').getAttribute('data-active-plan')).toBe(
      String(pricing.plans.findIndex((p) => p.highlighted))
    );
    expect(container.querySelectorAll('.rate-cell--hero')).toHaveLength(ROWS.length);
  });

  it('removes the 3-year term toggle and keeps the mobile plan picker accessible', () => {
    const container = renderHome();
    expect(container.querySelector('.rate-term')).toBeNull();
    expect(container.querySelectorAll('.rate-term-option')).toHaveLength(0);
    expect(container.textContent).not.toMatch(/save 25%|3 years/i);
    expect(container.querySelectorAll('.rate-picker-option[aria-pressed]')).toHaveLength(
      pricing.plans.length
    );
  });

  it('marks included e-invoices, e-way bills, and bill imports as free on Growth and Pro', () => {
    const container = renderHome();
    const quotas = [...container.querySelectorAll('.rate-plan-quota')].map((el) => el.textContent);
    expect(quotas).toEqual([
      '300 free e-invoices + e-way bills · 50 free bill imports a year',
      '600 free e-invoices + e-way bills · 300 free bill imports a year',
    ]);
    expect(container.textContent).toContain('(300/yr free in Growth, 600/yr free in Pro)');
    expect(container.textContent).toContain('(50/yr free in Growth, 300/yr free in Pro)');
  });
});

describe('customised ERP pathway', () => {
  it('omits bigger setups card block from the homepage pricing table', () => {
    const container = renderHome();
    expect(container.querySelector('.rate-bigger')).toBeNull();
  });

  it('routes custom ERP interest to /customised-erp', () => {
    const container = renderHome();
    const link = container.querySelector('.rate-custom-erp-banner a');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('/customised-erp/');
  });
});
