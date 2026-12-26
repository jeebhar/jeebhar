import type { Language } from '../../i18n/languages';
import type {
  LandingPageContent,
  Region,
  SiteContent,
  SiteContentDocument,
} from '../../models/site-content.model';
import { pick } from './localize';

/** The landing page at this path (with or without a trailing slash), or null. */
export const landingPageAt = (
  content: SiteContent,
  pathname: string
): LandingPageContent | null => {
  const slug = pathname.replace(/^\/+|\/+$/g, '');
  return content.landingPages.find((page) => page.slug === slug) ?? null;
};

/**
 * The tab title, which is also what Google indexes after running the app. Must
 * match what the server sends (PageRenderer::head()), otherwise the titles
 * written in the editor are overwritten the moment the page loads.
 *
 * @param domainRegion the domain's region, not the visitor's choice
 */
export const pageTitle = (
  doc: SiteContentDocument,
  language: Language,
  landing: LandingPageContent | null,
  domainRegion: Region
): string => {
  if (landing) return landing.seoTitle;
  const india = domainRegion === 'in' ? pick(doc.seoTitleIndia, language) : '';
  return india || pick(doc.seoTitle, language) || doc.brandName;
};
