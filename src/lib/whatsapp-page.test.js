import { describe, expect, it } from 'vitest';
import { FEATURE_PAGES } from '../data/featurePages';
import { FREE_TOOLS } from '../data/freeTools';
import { WHATSAPP_MESSAGES, blogPostWhatsAppMessage, pageWhatsAppMessage } from './whatsapp';

// The header, mobile-menu and sticky-bar WhatsApp buttons appear on every
// page. These checks keep their message tied to the page being read.
describe('page-aware WhatsApp message', () => {
  it.each(FEATURE_PAGES.map((p) => [p.slug, p]))('/%s sends its own feature message', (slug, page) => {
    expect(pageWhatsAppMessage(`/${slug}`)).toBe(page.waMessage);
    expect(pageWhatsAppMessage(`/${slug}/`)).toBe(page.waMessage);
  });

  it('gives every feature page a message of its own', () => {
    const messages = FEATURE_PAGES.map((p) => p.waMessage);
    expect(new Set(messages).size).toBe(messages.length);
    for (const m of messages) expect(m).not.toBe(WHATSAPP_MESSAGES.default);
  });

  it('names e-way bills on the e-way bill page', () => {
    expect(pageWhatsAppMessage('/e-way-bill-from-phone/')).toMatch(/e-way bill/i);
  });

  it.each(FREE_TOOLS.map((t) => [t.path]))('%s sends its tool message', (path) => {
    expect(pageWhatsAppMessage(path)).toBe(WHATSAPP_MESSAGES[path.slice(1)]);
  });

  it('leaves pages without their own message to the button default', () => {
    expect(pageWhatsAppMessage('/')).toBeUndefined();
    expect(pageWhatsAppMessage('/about-us/')).toBeUndefined();
  });

  it('names the post on a blog article', () => {
    expect(blogPostWhatsAppMessage('How to send e-way bills from mobile')).toContain(
      '"How to send e-way bills from mobile"'
    );
    expect(blogPostWhatsAppMessage('')).toBe(WHATSAPP_MESSAGES.blog);
    expect(pageWhatsAppMessage('/blog/some-post/')).toBe(WHATSAPP_MESSAGES.blog);
  });
});
