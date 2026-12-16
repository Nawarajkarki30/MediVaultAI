import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import App from '../App';

describe('MediVault AI Redesigned Homepage UI & Functional Suite', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renders the hero headline, badge, tagline, skip link, and working CTA destinations without fake video durations', () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /Skip to main content/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    const headline = screen.getByRole('heading', { level: 1 });
    expect(headline).toHaveTextContent(/Manage Your/i);
    expect(headline).toHaveTextContent(/Health Records/i);
    expect(headline).toHaveTextContent(/Smarter/i);
    expect(headline).toHaveTextContent(/with AI/i);

    expect(
      screen.getByText(/Secure · Private · For You & Your Family/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Your Personal Health Companion/i)).toBeInTheDocument();

    const createBtns = screen.getAllByRole('link', { name: /Create Free Account/i });
    expect(createBtns[0]).toHaveAttribute('href', '/auth/register');

    const loginLinks = screen.getAllByRole('link', { name: /^Log In$/i });
    expect(loginLinks[0]).toHaveAttribute('href', '/auth/login');

    const watchHowLinks = screen.getAllByRole('link', { name: /Watch How It Works/i });
    expect(watchHowLinks[0]).toHaveAttribute('href', '#how-it-works');
    expect(screen.queryByText(/1 min/i)).not.toBeInTheDocument();
  });

  it('renders horizontal navigation anchors and illustrative mobile Health Vault preview', () => {
    render(<App />);

    expect(screen.getAllByRole('link', { name: /^Home$/i })[0]).toHaveAttribute('href', '#home');
    expect(screen.getAllByRole('link', { name: /^Features$/i })[0]).toHaveAttribute(
      'href',
      '#features'
    );
    expect(screen.getAllByRole('link', { name: /^How It Works$/i })[0]).toHaveAttribute(
      'href',
      '#how-it-works'
    );
    expect(screen.getAllByRole('link', { name: /^Security$/i })[0]).toHaveAttribute(
      'href',
      '#security'
    );
    expect(screen.getAllByRole('link', { name: /^About$/i })[0]).toHaveAttribute('href', '#about');

    // Illustrative phone preview rows
    expect(screen.getByText('Your Health Vault')).toBeInTheDocument();
    expect(screen.getByText('Upload Report')).toBeInTheDocument();
    expect(screen.getByText('My Records')).toBeInTheDocument();
    expect(screen.getByText('AI Summary')).toBeInTheDocument();
    expect(screen.getByText('Share with Family')).toBeInTheDocument();
  });

  it('renders the four horizontal feature cards and the security assurance strip', () => {
    render(<App />);

    // 4 feature cards
    expect(screen.getByRole('heading', { name: 'Health Vault' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'AI Report Understanding' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'English & Nepali Support' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Family Sharing' })).toBeInTheDocument();

    // Security strip
    expect(
      screen.getByRole('heading', { name: /Your Data, Always Protected/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Encrypted Storage')).toBeInTheDocument();
    expect(screen.getByText('(AES-256-GCM)')).toBeInTheDocument();
    expect(screen.getByText('Secure Access')).toBeInTheDocument();
    expect(screen.getByText('Controlled Sharing')).toBeInTheDocument();
    expect(screen.getByText('People in Nepal')).toBeInTheDocument();
  });

  it('supports interactive English and नेपाली report reading switch inside How It Works', () => {
    render(<App />);

    expect(screen.getByText('Hemoglobin (Hb)')).toBeInTheDocument();
    expect(screen.getByText(/Hemoglobin carries oxygen in your red blood cells/i)).toBeInTheDocument();

    const readingGroup = screen.getByRole('group', { name: /Report explanation language/i });
    fireEvent.click(within(readingGroup).getByRole('button', { name: 'नेपाली' }));

    expect(
      screen.getByText(/हेमोग्लोबिनले रगतमा अक्सिजन पुर्‍याउने काम गर्छ/i)
    ).toBeInTheDocument();

    fireEvent.click(within(readingGroup).getByRole('button', { name: 'English' }));
    expect(screen.getByText(/Hemoglobin carries oxygen in your red blood cells/i)).toBeInTheDocument();
  });

  it('switches full homepage content including Family Sharing rows between English (EN) and Nepali (NP)', () => {
    render(<App />);

    expect(screen.getByText('Father (बुबा)')).toBeInTheDocument();

    const langButtons = screen.getAllByLabelText(/Select language/i);
    fireEvent.click(langButtons[0]);

    const nepaliOption = screen.getByRole('option', { name: /नेपाली \(NP\)/i });
    fireEvent.click(nepaliOption);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/आफ्नो स्वास्थ्य/i);
    expect(
      screen.getByRole('heading', { name: /तपाईंको डाटा, सधैं सुरक्षित/i })
    ).toBeInTheDocument();
    expect(screen.getByText('बुबा (Father)')).toBeInTheDocument();
    expect(screen.getByText('कम्प्लिट ब्लड काउन्ट (CBC)')).toBeInTheDocument();

    // Switch back to English
    fireEvent.click(screen.getAllByLabelText(/भाषा छान्नुहोस्/i)[0]);
    fireEvent.click(screen.getByRole('option', { name: /English \(EN\)/i }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Manage Your/i);
  });

  it('supports accessible FAQ accordion, Privacy/Terms policy modals, mobile drawer Escape, and roadmap scope', () => {
    const { container } = render(<App />);

    // Open mobile navigation drawer and dismiss via Escape
    const openMenuBtn = screen.getByRole('button', { name: /Open main menu/i });
    fireEvent.click(openMenuBtn);
    expect(
      screen.getByRole('dialog', { name: /Mobile Navigation/i })
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /Mobile Navigation/i })
    ).not.toBeInTheDocument();

    // Accessible FAQ expand/collapse in About section
    const secondFaqBtn = screen.getByRole('button', {
      name: /Who can view the medical reports I upload\?/i,
    });
    expect(secondFaqBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(secondFaqBtn);
    expect(secondFaqBtn).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText(/Each file is encrypted with AES-256-GCM before storage/i)
    ).toBeInTheDocument();

    // Footer Privacy Policy & Terms of Service modals
    const footer = screen.getByRole('contentinfo', { name: /Site Footer/i });
    fireEvent.click(within(footer).getByRole('button', { name: /Privacy Policy/i }));
    expect(screen.getByRole('dialog', { name: /Privacy Policy/i })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Privacy Policy/i })).not.toBeInTheDocument();

    fireEvent.click(within(footer).getByRole('button', { name: /Terms of Service/i }));
    expect(screen.getByRole('dialog', { name: /Terms of Service/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /I Understand/i }));
    expect(screen.queryByRole('dialog', { name: /Terms of Service/i })).not.toBeInTheDocument();

    // Below-the-fold sections & planned scope preserved
    expect(screen.getByRole('heading', { name: /How MediVault AI Works/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Health & Medication Reminders/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Hospital Companions/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/AI explanations are informational only/i)).toBeInTheDocument();
    expect(container.querySelectorAll('main').length).toBe(1);
  });
});
