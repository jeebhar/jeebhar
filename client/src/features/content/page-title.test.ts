import { describe, expect, it } from 'vitest';

import seed from '../../../../api/seed/default-content.json';
import { localizeContent } from './localize';
import { landingPageAt, pageTitle } from './page-title';
import type { SiteContentDocument } from '../../models/site-content.model';

const doc = seed as unknown as SiteContentDocument;

describe('landingPageAt', () => {
  it('finds a landing page with or without a trailing slash, and nothing else', () => {
    const content = localizeContent(doc, 'en');
    expect(landingPageAt(content, '/influencer-germany')?.region).toBe('eu');
    expect(landingPageAt(content, '/influencer-india/')?.region).toBe('in');
    expect(landingPageAt(content, '/')).toBeNull();
    expect(landingPageAt(content, '/impressum')).toBeNull();
  });
});

describe('pageTitle', () => {
  it('uses the title from the editor, in the current language', () => {
    expect(pageTitle(doc, 'en', null, 'all')).toBe(doc.seoTitle.en);
    expect(pageTitle(doc, 'de', null, 'eu')).toBe(doc.seoTitle.de);
  });

  it('uses the India title on jeebhar.in, or the general one when it is blank', () => {
    expect(pageTitle(doc, 'en', null, 'in')).toBe(doc.seoTitleIndia?.en);
    const blank = { ...doc, seoTitleIndia: { en: '', de: '' } };
    expect(pageTitle(blank, 'en', null, 'in')).toBe(doc.seoTitle.en);
  });

  it('uses the landing page’s own title', () => {
    const content = localizeContent(doc, 'de');
    const page = landingPageAt(content, '/influencer-germany');
    expect(pageTitle(doc, 'de', page, 'in')).toBe(page?.seoTitle);
  });
});
