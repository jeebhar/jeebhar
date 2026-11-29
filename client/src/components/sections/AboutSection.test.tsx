import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

import { AboutSection } from './AboutSection';

const body = 'Two Indians in Germany.\n\nWe run Jeebhar.\n\nReal stories for brands.';

describe('AboutSection', () => {
  it('shows the photo, the title and one paragraph per blank-line block', () => {
    render(
      <AboutSection
        title="Hi, we're Poornima & Devaji"
        body={body}
        imageUrl="/brand/about-us.webp"
      />
    );

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      "Hi, we're Poornima & Devaji"
    );
    expect(screen.getByRole('img')).toHaveAttribute('alt', "Hi, we're Poornima & Devaji");
    expect(screen.getByText('We run Jeebhar.').tagName).toBe('P');
    expect(screen.getAllByText(/./, { selector: 'p.text-lg' })).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Say hi' })).toBeInTheDocument();
  });

  it('keeps the text when the photo fails to load', () => {
    render(<AboutSection title="About" body="Text" imageUrl="/missing.webp" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByText('Text')).toBeInTheDocument();
  });

  it('renders nothing when there is no text at all', () => {
    const { container } = render(<AboutSection title="" body="" imageUrl="/a.webp" />);
    expect(container).toBeEmptyDOMElement();
  });
});
