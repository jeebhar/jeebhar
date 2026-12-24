import type { ReactNode } from 'react';

/**
 * VIEW — the shared section shell: id anchor, heading, optional actions.
 *
 * Every page section uses it, which keeps heading hierarchy and anchors
 * identical. `layout` varies the composition, so sections don't all look alike.
 */

interface SectionProps {
  id?: string;
  title?: string;
  description?: string;
  /** Controls placed on the heading row, e.g. carousel arrows. */
  actions?: ReactNode;
  /** `split` puts the heading beside the content on wide screens. */
  layout?: 'stacked' | 'split';
  children: ReactNode;
  className?: string;
}

export const Section = ({
  id,
  title,
  description,
  actions,
  layout = 'stacked',
  children,
  className = '',
}: SectionProps) => (
  <section
    id={id}
    aria-labelledby={id && title ? `${id}-heading` : undefined}
    className={`scroll-mt-24 py-14 md:py-20 ${
      layout === 'split' ? 'lg:grid lg:grid-cols-[1fr,1.8fr] lg:gap-14' : ''
    } ${className}`}
  >
    {title && (
      <div className="mb-8 flex flex-wrap content-start items-end justify-between gap-4">
        <div>
          <h2
            id={id ? `${id}-heading` : undefined}
            className="text-3xl font-extrabold tracking-tight text-white md:text-5xl"
          >
            {title}
          </h2>
          {description && <p className="mt-3 max-w-2xl text-lg text-brand-100">{description}</p>}
        </div>
        {actions}
      </div>
    )}
    {layout === 'split' ? <div className="min-w-0">{children}</div> : children}
  </section>
);
