import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { I18nProvider } from '../../i18n';
import { LegalPage } from './LegalPage';
import { legalSlugFromPath } from './legal.api';

const respond = (data: unknown, status = 200) =>
  vi.fn(
    async (_input: RequestInfo | URL, _init?: RequestInit) =>
      new Response(JSON.stringify({ ok: status < 400, data }), { status })
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('legalSlugFromPath', () => {
  it('recognises the legal pages, with or without a trailing slash', () => {
    expect(legalSlugFromPath('/impressum')).toBe('impressum');
    expect(legalSlugFromPath('/datenschutz/')).toBe('datenschutz');
  });

  it('returns null for everything else', () => {
    expect(legalSlugFromPath('/')).toBeNull();
    expect(legalSlugFromPath('/impressum/x')).toBeNull();
    expect(legalSlugFromPath('/agb')).toBeNull();
  });
});

describe('LegalPage', () => {
  it('loads the page in the current language and shows it', async () => {
    const fetchMock = respond({
      title: 'Impressum',
      html: '<h1>Impressum</h1><p>Devaji Patil</p>',
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <I18nProvider initial="de">
        <LegalPage slug="impressum" />
      </I18nProvider>
    );

    expect(await screen.findByRole('heading', { name: 'Impressum' })).toBeInTheDocument();
    expect(screen.getByText('Devaji Patil')).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/legal?page=impressum&lang=de');
    expect(screen.getByRole('link', { name: /Zurück zur Startseite/ })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('says so when the page cannot be loaded', async () => {
    vi.stubGlobal('fetch', respond(null, 500));

    render(
      <I18nProvider initial="en">
        <LegalPage slug="datenschutz" />
      </I18nProvider>
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
  });
});
