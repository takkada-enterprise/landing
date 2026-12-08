import { describe, expect, it } from 'vitest';

import { snapshot } from '../../scripts/checkRateCardDrift.mjs';
import { PRICING_TERMS, planPricing, pricing } from './siteContent.js';

describe('rateCardSnapshot term math', () => {
  it('matches the annual term constants to the snapshot', () => {
    expect(PRICING_TERMS).toHaveLength(1);
    const annualTerm = PRICING_TERMS.find((t) => t.id === '1y');
    expect(annualTerm?.discount).toBe(snapshot.termDiscount);
    expect(annualTerm?.years).toBe(snapshot.termYears);
  });

  it('reproduces the Growth and Pro figures from the snapshot', () => {
    const growth = pricing.plans.find((p) => p.plan === snapshot.plans.growth.publicName);
    const pro = pricing.plans.find((p) => p.plan === snapshot.plans.pro.publicName);
    expect(growth.annualPrice).toBe(3500);
    expect(pro.annualPrice).toBe(6480);

    expect(planPricing(growth, '1y').perYear).toBe(3500);
    expect(planPricing(pro, '1y').perYear).toBe(6480);
  });

  it('pins the priced add-ons and keeps retired plans off the site', () => {
    expect(Object.keys(snapshot.plans)).toEqual(['growth', 'pro']);
    expect(snapshot.addons).toEqual({
      own_whatsapp_number: { publicLabel: 'Own WhatsApp number', priceInr: 2500 },
      email_dispatch_reminders: { publicLabel: 'Email dispatch + reminders', priceInr: 2500 },
      payment_collection: { publicLabel: 'UPI payment collection', priceInr: 3000 },
      extra_user: { publicLabel: 'Extra user', priceInr: 3000 },
    });
    expect(snapshot.dashboardOnlyKeys).toEqual(
      expect.arrayContaining(['view_only', 'momentum', 'assurance', 'copilot', 'enterprise']),
    );
  });
});
