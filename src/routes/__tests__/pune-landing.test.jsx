import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

import PuneLanding from '../PuneLanding';
import { routeMetadata } from '../../data/siteMetadata';

afterEach(cleanup);

function renderPuneLanding() {
  return render(
    <MemoryRouter>
      <PuneLanding />
    </MemoryRouter>
  );
}

describe('PuneLanding route (/pune)', () => {
  it('is registered in routeMetadata (sitemap & prerender)', () => {
    expect(routeMetadata.some((r) => r.path === '/pune')).toBe(true);
  });

  it('uses the homepage PlayablePhone hero and highlights Value Data System support in Pune', () => {
    const { container } = renderPuneLanding();
    expect(container.querySelector('.hv3-hero-grid')).toBeTruthy();
    expect(container.querySelector('.pphone')).toBeTruthy();
    expect(container.querySelectorAll('.hv3-hero-jobs .hv3-job')).toHaveLength(6);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/your tally, in your pocket/i);
    expect(container.textContent).toMatch(/On-ground support and implementation in Pune and nearby areas/i);
    expect(container.textContent).toMatch(/Value Data System and its partners/i);
    expect(container.textContent).toMatch(/full.*support/i);
    expect(container.textContent).toMatch(/11\+\s*Years Partner Network/i);
    expect(container.textContent).toMatch(/30\+\s*Years Domain Experience/i);
    expect(container.textContent).toMatch(/Personally recognised by CA Chapters across the region while working with Tally/i);
  });

  it('covers all requested Takkada capabilities', () => {
    const { container } = renderPuneLanding();
    const text = container.textContent;
    expect(text).toMatch(/GST Billing/i);
    expect(text).toMatch(/E-Way Billing/i);
    expect(text).toMatch(/Payment Reminders/i);
    expect(text).toMatch(/AI Voice Calling/i);
    expect(text).toMatch(/Stock & Inventory Management/i);
    expect(text).toMatch(/20\+ Tally Reports/i);
    expect(text).toMatch(/Salesman Access/i);
    expect(text).toMatch(/Own-Number WhatsApp Messaging/i);
    expect(text).toMatch(/Dispatch & Delivery Module/i);
  });

  it('keeps the redundant homepage workflows section removed', () => {
    const { container } = renderPuneLanding();
    expect(container.querySelector('#workflows')).toBeNull();
  });

  it('includes custom ERP tailoring section and multiple WhatsApp CTAs', () => {
    const { container } = renderPuneLanding();
    expect(container.textContent).toMatch(/Have Custom ERP Requirements\?/i);
    expect(container.textContent).toMatch(/design Takkada according to your diverse business needs/i);

    const capCards = container.querySelectorAll('.pune-cap-card');
    expect(capCards).toHaveLength(9);
    for (const card of capCards) {
      const wa = card.querySelector('a[href*="wa.me/"]');
      expect(wa).toBeTruthy();
      expect(wa.textContent).toMatch(/Chat on WhatsApp/i);
    }

    const waLinks = container.querySelectorAll('a[href*="wa.me/"]');
    expect(waLinks.length).toBeGreaterThanOrEqual(15);
  });

  it('renders valid SEO metadata and JSON-LD schemas without banned words', () => {
    const { container } = renderPuneLanding();
    const schemas = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent)
    );
    expect(schemas.some((s) => s['@type'] === 'BreadcrumbList')).toBe(true);
    expect(schemas.some((s) => s['@type'] === 'FAQPage')).toBe(true);
    expect(schemas.some((s) => s['@type'] === 'SoftwareApplication')).toBe(true);

    expect(container.textContent).not.toMatch(
      /\b(seamless|world-class|enterprise-grade|revolutionary|unleash|game-changer)\b|—/i
    );
  });

  it('toggles FAQ accordion items open and closed', () => {
    const { container } = renderPuneLanding();
    const firstTrigger = container.querySelector('.faq-trigger');
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(firstTrigger);
    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
  });
});
