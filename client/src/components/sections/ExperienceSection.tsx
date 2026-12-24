import { Section } from '../ui';
import type { MediaMetric } from '../../models/site-content.model';
import { useI18n } from '../../i18n';

/**
 * VIEW — media-kit headline numbers.
 *
 * The first three lead, set large; the rest follow in a compact row. The order
 * is the owner's: it is the order of the rows in the content editor.
 */

interface ExperienceSectionProps {
  metrics: MediaMetric[];
}

/** How many numbers are set large. */
const LEAD_COUNT = 3;

export const ExperienceSection = ({ metrics }: ExperienceSectionProps) => {
  const { t } = useI18n();
  const lead = metrics.slice(0, LEAD_COUNT);
  const rest = metrics.slice(LEAD_COUNT);

  return (
    <Section
      id="experience"
      title={t('experience.title')}
      description={t('experience.description')}
    >
      <dl className="grid gap-y-6 sm:grid-cols-3 sm:gap-x-8">
        {lead.map((metric) => (
          <div key={metric._id ?? metric.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-lg text-brand-100">{metric.label}</dt>
            <dd className="font-display text-7xl font-extrabold leading-none tracking-tight text-brand-cyan lg:text-8xl">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>

      {rest.length > 0 && (
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-3 lg:grid-cols-5">
          {rest.map((metric) => (
            <div key={metric._id ?? metric.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-brand-200">{metric.label}</dt>
              <dd className="font-display text-3xl font-bold text-white">{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  );
};
