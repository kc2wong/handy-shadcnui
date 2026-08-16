import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiImageCarousel } from './hui-image-carousel';

const images = ['/a.jpg', '/b.jpg', '/c.jpg'];

describe('HuiImageCarousel', () => {
  it('renders a slide per image', () => {
    const { container } = render(<HuiImageCarousel images={images} />);
    expect(container.querySelectorAll('img')).toHaveLength(images.length);
  });

  it('renders a nav dot per image', () => {
    render(<HuiImageCarousel images={images} />);
    expect(screen.getByRole('button', { name: 'Carousel Nav Button 0' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Carousel Nav Button 2' })).toBeInTheDocument();
  });

  it('renders previous/next navigation buttons', () => {
    render(<HuiImageCarousel images={images} />);
    expect(screen.getByRole('button', { name: 'Previous image' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next image' })).toBeInTheDocument();
  });

  it('toggles the autoplay button pressed state on click', async () => {
    const user = userEvent.setup();
    render(<HuiImageCarousel images={images} />);
    const autoplay = screen.getByRole('button', { name: 'Autoplay' });
    expect(autoplay).toHaveAttribute('aria-pressed', 'false');
    await user.click(autoplay);
    expect(autoplay).toHaveAttribute('aria-pressed', 'true');
  });

  it('applies custom nav button labels', () => {
    render(
      <HuiImageCarousel
        images={images}
        langLabel={{ autoplay: 'Play', next: 'Forward', previous: 'Back' }}
      />
    );
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Forward' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
  });
});
