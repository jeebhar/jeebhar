/**
 * Every fixed piece of interface text, in both languages.
 *
 * `en` is the reference. `de` is typed as `Messages`, so a key missing from the
 * German dictionary is a COMPILE error — a half-translated page cannot ship.
 *
 * Content the owner edits (hero text, services, work, reels, stats) is NOT here;
 * it is translated in the content editor and stored with the content.
 *
 * Placeholders like {year} are filled in by `t('key', { year: 2026 })`.
 */

const en = {
  // Navigation
  'nav.home': 'Home',
  'nav.about': 'About us',
  'nav.services': 'Our Services',
  'nav.work': 'Our Work',
  'nav.reels': 'Our Reels',
  'nav.contact': 'Contact Us',
  'nav.mediaKit': 'Media Kit',
  'nav.menu': 'Menu',
  'nav.close': 'Close',
  'nav.main': 'Main',
  'nav.backToTop': '{brand} — back to top',
  'nav.skipToContent': 'Skip to content',
  'language.label': 'Language',
  'language.switchTo': 'Switch to {language}',
  'region.label': 'Show work from',
  'region.all': 'All',
  'region.eu': 'Europe',
  'region.in': 'India',
  'region.allLong': 'all regions',
  'region.empty': 'Nothing from {region} here yet.',
  'region.showAll': 'Show all regions',

  // Hero
  'hero.cta': 'Let’s grow your brand',
  'hero.mediaKit': 'View media kit',

  // Sections
  'about.eyebrow': 'About us',
  'about.cta': 'Say hi',
  'services.title': 'Our Services',
  'services.description': 'Four ways we grow your brand — tap any card to read the detail.',
  'experience.title': 'Our Experience',
  'experience.description': 'Our reach at a glance, straight from our media kit.',
  'work.title': 'Our Work',
  'work.description': 'Brands we partner with, and the cuisines we shoot, style and campaign for.',
  'work.empty': 'Case studies are on their way.',
  'reels.title': 'Our Reels',
  'reels.description': 'Food vlogs and brand creatives that earned the scroll-stop.',
  'reels.badge': 'Food & ads',
  'reels.empty': 'Reels are coming soon.',
  'reels.watch': 'Watch on Instagram',
  'travel.title': 'Travel Reels',
  'travel.description': 'Destination and travel storytelling, shot and edited in house.',
  'travel.badge': 'Travel',
  'travel.empty': 'Travel reels are coming soon.',
  'carousel.back': 'Scroll {label} backwards',
  'carousel.forward': 'Scroll {label} forwards',
  'carousel.pause': 'Pause {label}',
  'carousel.play': 'Play {label}',
  'section.failed': '{label} could not be displayed.',

  // Contact
  'contact.title': 'Contact Us',
  'contact.description': 'Tell us about your brand and what you want to achieve.',
  'contact.name': 'Name',
  'contact.email': 'Email',
  'contact.phone': 'Phone number with country code',
  'contact.subject': 'Subject',
  'contact.body': 'Message',
  'contact.bodyPlaceholder': 'What are you working on, and what does success look like?',
  'contact.send': 'Send enquiry',
  'contact.sending': 'Sending…',
  'contact.direct': 'Prefer to reach us directly?',
  'contact.personal': 'You talk to us, Poornima & Devaji, directly. No agency layers.',
  'contact.avatarAlt': 'Poornima and Devaji',
  'contact.success': 'Thanks — your enquiry has been received. We will be in touch shortly.',
  'contact.fixFields': 'Please correct the highlighted fields.',
  'contact.failed': 'Unable to send your enquiry. Please try again.',
  'contact.error.name': 'Please enter your name.',
  'contact.error.email': 'Please enter a valid email address.',
  'contact.error.phone': 'Please enter a valid phone number.',
  'contact.error.subject': 'Please enter a subject of at least 3 characters.',
  'contact.error.body': 'Please write a message of at least 10 characters.',

  // Footer
  'footer.tagline': 'Social media marketing that makes brands visible to expats',
  'footer.contact': 'Contact',
  'footer.follow': 'Follow',
  'footer.rights': '© {year} {brand}. All rights reserved.',
  'footer.legal': 'Legal',
  'footer.imprint': 'Legal notice',
  'footer.privacy': 'Privacy policy',
  'legal.loading': 'Loading…',
  'legal.error': 'This page could not be loaded. Please try again later.',
  'legal.back': 'Back to the home page',

  // Page states
  'page.loading': 'Loading…',
  'page.loadFailed': 'We could not load the site',
  'page.retry': 'Try again',

  // Document
  'meta.title': 'Jeebhar — Social media marketing & UGC to reach expats in Europe',
} as const;

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

const de: Messages = {
  'nav.home': 'Start',
  'nav.about': 'Über uns',
  'nav.services': 'Leistungen',
  'nav.work': 'Unsere Arbeit',
  'nav.reels': 'Unsere Reels',
  'nav.contact': 'Kontakt',
  'nav.mediaKit': 'Media Kit',
  'nav.menu': 'Menü',
  'nav.close': 'Schließen',
  'nav.main': 'Hauptmenü',
  'nav.backToTop': '{brand} — nach oben',
  'nav.skipToContent': 'Zum Inhalt springen',
  'language.label': 'Sprache',
  'language.switchTo': 'Zu {language} wechseln',
  'region.label': 'Arbeiten zeigen aus',
  'region.all': 'Alle',
  'region.eu': 'Europa',
  'region.in': 'Indien',
  'region.allLong': 'allen Regionen',
  'region.empty': 'Aus {region} gibt es hier noch nichts.',
  'region.showAll': 'Alle Regionen zeigen',

  'about.eyebrow': 'Über uns',
  'about.cta': 'Hallo sagen',
  'hero.cta': 'Lassen Sie uns Ihre Marke stärken',
  'hero.mediaKit': 'Media Kit ansehen',

  'services.title': 'Unsere Leistungen',
  'services.description':
    'Vier Wege, wie wir Ihre Marke wachsen lassen — tippen Sie auf eine Karte für Details.',
  'experience.title': 'Unsere Erfahrung',
  'experience.description': 'Unsere Reichweite auf einen Blick, direkt aus unserem Media Kit.',
  'work.title': 'Unsere Arbeit',
  'work.description':
    'Marken, mit denen wir zusammenarbeiten, und die Küchen, die wir fotografieren, stylen und bewerben.',
  'work.empty': 'Referenzen folgen in Kürze.',
  'reels.title': 'Unsere Reels',
  'reels.description': 'Food-Vlogs und Marken-Creatives, bei denen man nicht weiterscrollt.',
  'reels.badge': 'Food & Werbung',
  'reels.empty': 'Reels folgen in Kürze.',
  'reels.watch': 'Auf Instagram ansehen',
  'travel.title': 'Reise-Reels',
  'travel.description': 'Reise- und Destinations-Storytelling, selbst gedreht und geschnitten.',
  'travel.badge': 'Reisen',
  'travel.empty': 'Reise-Reels folgen in Kürze.',
  'carousel.back': '{label} zurückblättern',
  'carousel.forward': '{label} vorblättern',
  'carousel.pause': '{label} anhalten',
  'carousel.play': '{label} abspielen',
  'section.failed': '{label} konnte nicht angezeigt werden.',

  'contact.title': 'Kontakt',
  'contact.description': 'Erzählen Sie uns von Ihrer Marke und Ihren Zielen.',
  'contact.name': 'Name',
  'contact.email': 'E-Mail',
  'contact.phone': 'Telefonnummer',
  'contact.subject': 'Betreff',
  'contact.body': 'Nachricht',
  'contact.bodyPlaceholder': 'Woran arbeiten Sie, und wie sieht Erfolg für Sie aus?',
  'contact.send': 'Anfrage senden',
  'contact.sending': 'Wird gesendet…',
  'contact.direct': 'Lieber direkt Kontakt aufnehmen?',
  'contact.personal': 'Sie sprechen direkt mit uns, Poornima & Devaji. Ohne Umwege.',
  'contact.avatarAlt': 'Poornima und Devaji',
  'contact.success': 'Danke — Ihre Anfrage ist eingegangen. Wir melden uns in Kürze.',
  'contact.fixFields': 'Bitte korrigieren Sie die markierten Felder.',
  'contact.failed': 'Ihre Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
  'contact.error.name': 'Bitte geben Sie Ihren Namen ein.',
  'contact.error.email': 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
  'contact.error.phone': 'Bitte geben Sie eine gültige Telefonnummer ein.',
  'contact.error.subject': 'Bitte geben Sie einen Betreff mit mindestens 3 Zeichen ein.',
  'contact.error.body': 'Bitte schreiben Sie eine Nachricht mit mindestens 10 Zeichen.',

  'footer.tagline': 'Social-Media-Marketing, das Marken bei Expats sichtbar macht',
  'footer.contact': 'Kontakt',
  'footer.follow': 'Folgen',
  'footer.rights': '© {year} {brand}. Alle Rechte vorbehalten.',
  'footer.legal': 'Rechtliches',
  'footer.imprint': 'Impressum',
  'footer.privacy': 'Datenschutz',
  'legal.loading': 'Wird geladen …',
  'legal.error':
    'Diese Seite konnte nicht geladen werden. Bitte versuchen Sie es später noch einmal.',
  'legal.back': 'Zurück zur Startseite',

  'page.loading': 'Wird geladen…',
  'page.loadFailed': 'Die Seite konnte nicht geladen werden',
  'page.retry': 'Erneut versuchen',

  'meta.title': 'Jeebhar — Social-Media-Marketing & UGC für Expats in Europa',
};

export const MESSAGES = { en, de } as const satisfies Record<string, Messages>;
