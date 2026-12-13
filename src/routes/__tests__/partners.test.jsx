import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('vite-react-ssg', () => ({
  Head: ({ children }) => children,
  ClientOnly: ({ children }) => children,
}));

import Partners from '../Partners';
import { PhoneModalProvider } from '../../context/PhoneModalContext';

function renderPartners() {
  return render(
    <MemoryRouter>
      <PhoneModalProvider>
        <Partners />
      </PhoneModalProvider>
    </MemoryRouter>
  );
}

describe('Partners route (/partners)', () => {
  beforeEach(() => {
    window.fbq = vi.fn();
    window.clarity = vi.fn();
    vi.spyOn(window, 'open').mockImplementation(() => null);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    delete window.fbq;
    delete window.clarity;
  });

  it('renders the partner headline, value pills, and Become a Partner form', () => {
    renderPartners();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Turn Your Client Network Into\s*Recurring Monthly Income/i
    );
    expect(screen.getByRole('heading', { level: 2, name: /Become a Partner/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter Phone')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Register on WhatsApp/i })).toBeInTheDocument();
  });

  it('validates missing name or invalid phone before redirecting', () => {
    renderPartners();
    fireEvent.click(screen.getByRole('button', { name: /Register on WhatsApp/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter your name/i);
    expect(window.open).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Savinn' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Phone'), { target: { value: '12345' } });
    fireEvent.click(screen.getByRole('button', { name: /Register on WhatsApp/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid 10-digit Indian mobile number/i);
    expect(window.open).not.toHaveBeenCalled();
  });

  it('fires Meta Pixel Lead + advanced matching and diverts to WhatsApp with Name and Phone', () => {
    renderPartners();
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Savinn' } });
    fireEvent.change(screen.getByPlaceholderText('Enter Phone'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByRole('button', { name: /Register on WhatsApp/i }));

    expect(window.fbq).toHaveBeenCalledWith('init', '1485519606341338', { ph: '919876543210' });
    expect(window.fbq).toHaveBeenCalledWith('track', 'Lead', { content_name: 'whatsapp_click' });
    expect(window.clarity).toHaveBeenCalledWith('event', 'whatsapp_cta_click');
    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining('https://wa.me/917019152071?text='),
      '_blank',
      'noopener,noreferrer'
    );
    const openedUrl = window.open.mock.calls[0][0];
    expect(decodeURIComponent(openedUrl)).toContain('Name: Savinn, Phone: +91 9876543210');

    const fallbackLink = screen.getByRole('link', { name: /Continue to WhatsApp chat/i });
    expect(fallbackLink.getAttribute('href')).toBe(openedUrl);
  });
});
