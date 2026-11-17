import { createElement } from 'react';

export function GoogleBrandIcon({ size = 20 }: { size?: number }) {
  return createElement('img', {
    src: '/google-brand.png',
    width: size,
    height: size,
    alt: '',
    style: { display: 'block' },
  });
}
