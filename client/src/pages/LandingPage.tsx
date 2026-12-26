import { Button } from '../components/ui';
import { ContactSection } from '../components/sections/ContactSection';
import { ExperienceSection } from '../components/sections/ExperienceSection';
import { ReelsSection } from '../components/sections/ReelsSection';
import { WorkSection } from '../components/sections/WorkSection';
import { filterByRegion } from '../region';
import { resolveMediaKitUrl } from '../utils/content';
import { scrollToSection } from '../utils/scroll';
import { useI18n } from '../i18n';
import type { LandingPageContent, SiteContent } from '../models/site-content.model';

/**
 * PAGE — one search topic, e.g. /influencer-germany: its own heading and text,
 * then the same proof and contact form as the home page.
 *
 * Shows the page's region, not the visitor's region switch: a page about
 * Germany shows European work. The server renders the same content for
 * crawlers (PageRenderer::landingSnapshot()).
 */

interface LandingPageProps {
  page: LandingPageContent;
  content: SiteContent;
}

export const LandingPage = ({ page, content }: LandingPageProps) => {
  const { t } = useI18n();
  const region = page.region ?? 'all';
  const work = filterByRegion(content.work, region);
  const reels = filterByRegion(content.reels, region);
  const travelReels = filterByRegion(content.travelReels, region);
  const blocks = page.body
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <main id="main" className="mx-auto max-w-6xl px-4">
      <header className="grid gap-6 pt-16 md:pt-24">
        <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
          {page.heading}
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-brand-100">{page.intro}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button variant="accent" size="lg" onClick={() => scrollToSection('contact')}>
            {t('hero.cta')}
          </Button>
          <a
            href={resolveMediaKitUrl(content.mediaKitUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-brand-cyan/60 px-6 py-3 font-semibold text-brand-cyan transition hover:bg-brand-cyan/10"
          >
            {t('hero.mediaKit')}
          </a>
        </div>
      </header>

      <article className="max-w-3xl py-14 text-lg leading-relaxed text-brand-100">
        {blocks.map((block, index) =>
          block.startsWith('## ') ? (
            <h2 key={index} className="mb-3 mt-10 text-2xl font-bold text-white md:text-3xl">
              {block.slice(3).trim()}
            </h2>
          ) : (
            <p key={index} className="mb-4">
              {block}
            </p>
          )
        )}
      </article>

      <ExperienceSection metrics={content.mediaKitMetrics} />
      {work.length > 0 && <WorkSection work={work} />}
      {reels.length > 0 && (
        <ReelsSection
          id="reels"
          title={t('reels.title')}
          description={t('reels.description')}
          reels={reels}
          badge={t('reels.badge')}
          emptyMessage={t('reels.empty')}
        />
      )}
      {travelReels.length > 0 && (
        <ReelsSection
          id="travel"
          title={t('travel.title')}
          description={t('travel.description')}
          reels={travelReels}
          badge={t('travel.badge')}
          emptyMessage={t('travel.empty')}
        />
      )}
      <ContactSection contact={content.contact} />
    </main>
  );
};
