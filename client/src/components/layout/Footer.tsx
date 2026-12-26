import { Logo, SocialLinks } from '../ui';
import type { ContactDetails, LandingPageContent } from '../../models/site-content.model';
import { useI18n } from '../../i18n';

/**
 * VIEW — site footer, centred: logo and tagline, contact details, social
 * icons, copyright and the legal links (Impressum, privacy policy; German law
 * wants them reachable from every page). Social icons for unset profiles are
 * left out.
 */

interface FooterProps {
  brandName: string;
  contact: ContactDetails;
  /** Linked on every page, so visitors and search engines find them. */
  landingPages?: LandingPageContent[];
}

export const Footer = ({ brandName, contact, landingPages = [] }: FooterProps) => {
  const { t } = useI18n();
  const tel = contact.phone.replace(/\s/g, '');

  return (
    <footer className="border-t border-white/10 bg-brand-950/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-14 text-center">
        <div className="flex flex-col items-center">
          <Logo variant="full" height={40} />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-200">
            {t('footer.tagline')}
          </p>
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">{t('footer.contact')}</h2>
          <address className="mt-1 flex flex-col items-center gap-x-6 text-sm not-italic text-brand-100 sm:flex-row sm:flex-wrap sm:justify-center">
            <span className="inline-flex min-h-11 items-center">{contact.address}</span>
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex min-h-11 items-center hover:text-white"
            >
              {contact.email}
            </a>
            <a href={`tel:${tel}`} className="inline-flex min-h-11 items-center hover:text-white">
              {contact.phone}
            </a>
          </address>
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">{t('footer.follow')}</h2>
          <SocialLinks contact={contact} className="mt-3 justify-center" />
        </div>

        {landingPages.length > 0 && (
          <nav aria-labelledby="footer-topics">
            <h2 id="footer-topics" className="text-lg font-bold text-white">
              {t('footer.topics')}
            </h2>
            <ul className="mt-1 flex flex-col items-center gap-x-6 text-sm text-brand-100 sm:flex-row sm:flex-wrap sm:justify-center">
              {landingPages.map((page) => (
                <li key={page.slug}>
                  <a
                    href={`/${page.slug}`}
                    className="inline-flex min-h-11 items-center hover:text-white"
                  >
                    {page.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className="border-t border-white/10 px-4 py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center text-xs text-brand-200 sm:flex-row sm:justify-center sm:gap-6">
          <p>{t('footer.rights', { year: new Date().getFullYear(), brand: brandName })}</p>
          <nav aria-label={t('footer.legal')} className="flex gap-4">
            <a href="/impressum" className="inline-flex min-h-11 items-center hover:text-white">
              {t('footer.imprint')}
            </a>
            <a href="/datenschutz" className="inline-flex min-h-11 items-center hover:text-white">
              {t('footer.privacy')}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
};
