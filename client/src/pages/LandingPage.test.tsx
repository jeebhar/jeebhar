import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import seed from '../../../api/seed/default-content.json';
import { Footer } from '../components/layout/Footer';
import { I18nProvider } from '../i18n';
import { LandingPage } from './LandingPage';
import { RegionProvider } from '../region';
import { localizeContent } from '../features/content/localize';
import type { SiteContentDocument } from '../models/site-content.model';

const content = localizeContent(seed as unknown as SiteContentDocument, 'en');

const show = (slug: string) => {
  const page = content.landingPages.find((item) => item.slug === slug);
  if (!page) throw new Error(`no page ${slug}`);
  render(
    <I18nProvider initial="en">
      <RegionProvider initial="all">
        <LandingPage page={page} content={content} />
        <Footer brandName="Jeebhar" contact={content.contact} landingPages={content.landingPages} />
      </RegionProvider>
    </I18nProvider>
  );
  return page;
};

describe('LandingPage', () => {
  it('shows one h1, the "## " lines as headings, and the contact form', () => {
    const page = show('influencer-germany');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(page.heading);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Who you reach with us' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/^##/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send enquiry' })).toBeInTheDocument();
  });

  it('leaves out reels when the region has none', () => {
    show('influencer-india');
    expect(screen.queryByRole('heading', { name: 'Our Reels' })).not.toBeInTheDocument();
  });

  it('is linked from the footer', () => {
    show('influencer-europe');
    expect(screen.getByRole('link', { name: 'Influencers in Germany' })).toHaveAttribute(
      'href',
      '/influencer-germany'
    );
  });
});
