/**
 * MODEL — the shape of the data the app renders.
 *
 * Two layers, on purpose:
 *
 *   SiteContentDocument   what the API stores and the editor edits.
 *                         Translatable text is { en, de }.
 *   SiteContent           what the page renders: the document resolved to ONE
 *                         language by `localizeContent()`. Plain strings only.
 *
 * Section components only ever see SiteContent, so they know nothing about
 * languages — switching language changes their props, not their code.
 */

import type { Language } from '../i18n/languages';

/**
 * Where a piece of work is from. jeebhar.de shows Europe, jeebhar.in India,
 * jeebhar.com everything; visitors can switch with the region toggle.
 */
export type Region = 'all' | 'eu' | 'in';

/** A piece of text the owner writes in both languages. German may be blank. */
export type LocalizedText = Record<Language, string>;

/** `T` with the listed keys turned into LocalizedText. */
type Localized<T, K extends keyof T> = Omit<T, K> & { [P in K]: LocalizedText };

// ---------------------------------------------------------------------------
// View model — one language, what components render
// ---------------------------------------------------------------------------

export interface ServiceItem {
  _id?: string;
  title: string;
  shortDescription: string;
  longDescription: string;
}

export interface WorkItem {
  _id?: string;
  title: string;
  imageUrl: string;
  description: string;
  region?: Region;
}

export interface ReelItem {
  _id?: string;
  title: string;
  /**
   * Optional cover image. Instagram does not expose reel covers to third
   * parties, so this is either an uploaded image or blank — in which case the
   * view renders a branded tile instead.
   */
  thumbnailUrl: string;
  instagramUrl: string;
  region?: Region;
}

export interface MediaMetric {
  _id?: string;
  label: string;
  value: string;
}

export interface ContactDetails {
  address: string;
  email: string;
  phone: string;
  facebookUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

/** Who runs the site, for the Impressum and privacy policy (one language). */
export interface LegalDetails {
  businessName: string;
  ownerName: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  vatId: string;
}

/** A page of its own for one search topic, e.g. /influencer-germany. */
export interface LandingPageContent {
  _id?: string;
  /** Path without the slash. Fixed: changing it breaks links and search results. */
  slug: string;
  /** Whose work the page shows. */
  region?: Region;
  /** Link text in the footer. */
  navLabel: string;
  seoTitle: string;
  seoDescription: string;
  heading: string;
  intro: string;
  /** A blank line starts a paragraph; "## " in front makes a heading. */
  body: string;
}

export interface SiteContent {
  brandName: string;
  heroEyebrow: string;
  heroHeading: string;
  heroSubheading: string;
  /** Banner behind the hero text. Same image in both languages. */
  heroImageUrl: string;
  /** About us: who is behind Jeebhar. Paragraphs separated by a blank line. */
  aboutTitle: string;
  aboutBody: string;
  aboutImageUrl: string;
  mediaKitUrl: string;
  services: ServiceItem[];
  work: WorkItem[];
  /** Food vlogs and restaurant ad creatives. */
  reels: ReelItem[];
  /** Travel reels — same shape, rendered as its own section. */
  travelReels: ReelItem[];
  mediaKitMetrics: MediaMetric[];
  landingPages: LandingPageContent[];
  contact: ContactDetails;
  legal?: LegalDetails;
}

// ---------------------------------------------------------------------------
// Document model — both languages, what the API stores and the editor edits
// ---------------------------------------------------------------------------

export type ServiceDoc = Localized<ServiceItem, 'title' | 'shortDescription' | 'longDescription'>;
export type WorkDoc = Localized<WorkItem, 'title' | 'description'>;
export type ReelDoc = Localized<ReelItem, 'title'>;
export type MetricDoc = Localized<MediaMetric, 'label'>;

export type LandingPageDoc = Localized<
  LandingPageContent,
  'navLabel' | 'seoTitle' | 'seoDescription' | 'heading' | 'intro' | 'body'
>;

export interface SiteContentDocument {
  brandName: string;
  heroEyebrow: LocalizedText;
  heroHeading: LocalizedText;
  heroSubheading: LocalizedText;
  heroImageUrl: string;
  aboutTitle: LocalizedText;
  aboutBody: LocalizedText;
  aboutImageUrl: string;
  /** Search engines: page title and meta description. Not shown on the page. */
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  /** The same for jeebhar.in; blank = the general ones. */
  seoTitleIndia?: LocalizedText;
  seoDescriptionIndia?: LocalizedText;
  mediaKitUrl: string;
  services: ServiceDoc[];
  work: WorkDoc[];
  reels: ReelDoc[];
  travelReels: ReelDoc[];
  mediaKitMetrics: MetricDoc[];
  landingPages?: LandingPageDoc[];
  contact: ContactDetails;
  legal: Localized<LegalDetails, 'country'>;
}

export const emptyText = (): LocalizedText => ({ en: '', de: '' });

/** Blank editor rows — used when the admin clicks "Add …". */
export const emptyServiceDoc = (): ServiceDoc => ({
  title: emptyText(),
  shortDescription: emptyText(),
  longDescription: emptyText(),
});
export const emptyWorkDoc = (): WorkDoc => ({
  title: emptyText(),
  imageUrl: '',
  description: emptyText(),
  region: 'all',
});
export const emptyReelDoc = (): ReelDoc => ({
  title: emptyText(),
  thumbnailUrl: '',
  instagramUrl: '',
  region: 'all',
});
export const emptyMetricDoc = (): MetricDoc => ({ label: emptyText(), value: '' });
