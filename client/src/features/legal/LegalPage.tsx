import { useEffect, useState } from 'react';

import { Section } from '../../components/ui';
import { useI18n } from '../../i18n';
import { fetchLegalPage, type LegalDocument, type LegalSlug } from './legal.api';

/**
 * PAGE — Impressum or privacy policy, at /impressum and /datenschutz.
 *
 * The server already rendered the text into the page for crawlers and for
 * visitors without JavaScript; here it is fetched again in the visitor's
 * current language, so the EN | DE toggle works on these pages too.
 *
 * `?lang=de` (the English text links to the binding German one) switches the
 * site language once on arrival.
 */

interface LegalPageProps {
  slug: LegalSlug;
}

type State = { status: 'loading' } | { status: 'ready'; page: LegalDocument } | { status: 'error' };

export const LegalPage = ({ slug }: LegalPageProps) => {
  const { language, setLanguage, t } = useI18n();
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('lang');
    if (requested === 'de' || requested === 'en') {
      setLanguage(requested);
    }
  }, [setLanguage]);

  useEffect(() => {
    const controller = new AbortController();
    fetchLegalPage(slug, language, controller.signal)
      .then((page) => {
        setState({ status: 'ready', page });
        document.title = `${page.title} – Jeebhar`;
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error' });
      });
    return () => controller.abort();
  }, [slug, language]);

  return (
    <main id="main">
      <Section id={slug}>
        <div className="mx-auto max-w-3xl">
          {state.status === 'loading' && (
            <p className="text-brand-200" role="status">
              {t('legal.loading')}
            </p>
          )}
          {state.status === 'error' && (
            <p className="text-brand-100" role="alert">
              {t('legal.error')}
            </p>
          )}
          {state.status === 'ready' && (
            <article
              className="legal-text"
              // Trusted: built by our own API, every content value escaped (LegalPages.php).
              dangerouslySetInnerHTML={{ __html: state.page.html }}
            />
          )}
          <p className="mt-12">
            <a href="/" className="font-semibold text-brand-cyan hover:text-white">
              ← {t('legal.back')}
            </a>
          </p>
        </div>
      </Section>
    </main>
  );
};
