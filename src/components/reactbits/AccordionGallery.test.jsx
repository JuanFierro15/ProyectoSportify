import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import AccordionGallery from './AccordionGallery';

const primeraImagen = (item) =>
  render(<AccordionGallery items={[item]} />).container.querySelector('.ag-panel img');

describe('AccordionGallery - foto grande opcional', () => {
  it('sin imageLg dibuja el <img> directo, sin <picture>', () => {
    const img = primeraImagen({ label: 'Torneos', image: 'foto.webp' });

    expect(img.parentElement).toHaveClass('ag-panel__media');
    expect(img.closest('picture')).toBeNull();
    expect(img).toHaveAttribute('src', 'foto.webp');
    expect(img).toHaveAttribute('loading', 'lazy');
  });

  it('con imageLg ofrece la grande desde 64em y conserva el <img>', () => {
    const img = primeraImagen({ label: 'Torneos', image: 'foto.webp', imageLg: 'foto-lg.webp' });

    const picture = img.parentElement;
    expect(picture.tagName).toBe('PICTURE');
    expect(picture.parentElement).toHaveClass('ag-panel__media');
    const source = img.previousElementSibling;
    expect(source).toHaveAttribute('media', '(min-width: 64em)');
    expect(source).toHaveAttribute('srcset', 'foto-lg.webp');
    expect(img).toHaveAttribute('src', 'foto.webp');
    expect(img).toHaveAttribute('alt', 'Torneos');
    expect(img).toHaveAttribute('loading', 'lazy');
  });
});
