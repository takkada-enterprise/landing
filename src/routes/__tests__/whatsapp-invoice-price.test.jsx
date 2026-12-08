import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({ Head: ({ children }) => children, ClientOnly: ({ children }) => children }));
vi.mock('../../data/siteContent', async (importOriginal) => {
  const m = await importOriginal();
  return {
    ...m,
    pricing: { ...m.pricing, plans: m.pricing.plans.map((p) => (p.plan === 'Growth' ? { ...p, annualPrice: 4000 } : p)) },
  };
});

import WhatsAppInvoice from '../WhatsAppInvoice';

describe('WhatsAppInvoice FAQ price', () => {
  it('is derived from the Growth plan price, never hand-typed', () => {
    const { container } = render(<MemoryRouter><WhatsAppInvoice /></MemoryRouter>);
    expect(container.textContent).toContain('Growth plan (₹4,000/year)');
    expect(container.textContent).not.toContain('₹3,500/year');
  });
});
