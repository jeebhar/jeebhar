import { useState } from 'react';

import { Button, Section } from '../ui';
import { scrollToSection } from '../../utils/scroll';
import { useI18n } from '../../i18n';

/**
 * VIEW — "About us": the people behind Jeebhar, right after the hero.
 *
 * Visitors decide in the first scroll whether there are real people behind a
 * site; a photo and a short personal story build that trust before the
 * services list asks for anything.
 *
 * The body is plain text; a blank line starts a new paragraph.
 */

interface AboutSectionProps {
  title: string;
  body: string;
  imageUrl: string;
}

export const AboutSection = ({ title, body, imageUrl }: AboutSectionProps) => {
  const { t } = useI18n();
  const [imageFailed, setImageFailed] = useState(false);
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (!title && paragraphs.length === 0) return null;

  return (
    <Section id="about">
      <div className="grid items-center gap-10 md:grid-cols-[2fr,3fr] md:gap-14">
        {imageUrl && !imageFailed && (
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            {/* Brand-coloured offset frame behind the photo. */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3 -right-3 h-full w-full rounded-3xl border-2 border-accent/60"
            />
            <img
              src={imageUrl}
              alt={title}
              loading="lazy"
              decoding="async"
              width={960}
              height={1200}
              onError={() => setImageFailed(true)}
              className="relative aspect-[4/5] w-full rounded-3xl object-cover shadow-2xl"
            />
          </div>
        )}

        <div className="grid gap-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-cyan">
            {t('about.eyebrow')}
          </p>
          {title && (
            <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              {title}
            </h2>
          )}
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="text-lg leading-relaxed text-brand-100">
              {paragraph}
            </p>
          ))}
          <div>
            <Button variant="accent" size="lg" onClick={() => scrollToSection('contact')}>
              {t('about.cta')}
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
};
